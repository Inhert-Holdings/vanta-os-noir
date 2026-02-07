import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const roles = [
  "OWNER",
  "MANAGER",
  "CASHIER",
  "WAITER",
  "KITCHEN",
  "INVENTORY"
] as const;

const defaultAdminPassword = "vanta1234";

const orgs = [
  {
    name: "Ruby's",
    slug: "rubys",
    branchName: "Rubys Fine Dine",
    areas: ["Lounge", "Outside Garden"]
  },
  {
    name: "SIP",
    slug: "sip",
    branchName: "SIP Coffee Tea and Cafe",
    areas: ["Lounge", "Outside Garden"]
  },
  {
    name: "Drip",
    slug: "drip",
    branchName: "Drip Fine Dine",
    areas: ["Lounge", "Rooftop"]
  }
];

const categories = [
  { name: "Starters", sortOrder: 1 },
  { name: "Mains", sortOrder: 2 },
  { name: "Desserts", sortOrder: 3 },
  { name: "Beverages", sortOrder: 4 }
];

const items = [
  { category: "Starters", name: "Caviar Cloud", priceCents: 1800, description: "Whipped creme fraiche, brioche toast" },
  { category: "Starters", name: "Obsidian Tartare", priceCents: 1600, description: "Hand-cut beef, black garlic" },
  { category: "Starters", name: "Charred Octopus", priceCents: 1700, description: "Smoked paprika, lemon oil" },
  { category: "Starters", name: "Heirloom Salad", priceCents: 1200, description: "Citrus, aged balsamic" },
  { category: "Mains", name: "Wagyu Ribeye", priceCents: 4200, description: "60-day dry aged" },
  { category: "Mains", name: "Seabass Noir", priceCents: 3200, description: "Saffron beurre blanc" },
  { category: "Mains", name: "Truffle Gnocchi", priceCents: 2600, description: "Brown butter, wild herbs" },
  { category: "Mains", name: "Miso Glazed Duck", priceCents: 3400, description: "Caramelized chicory" },
  { category: "Mains", name: "Midnight Risotto", priceCents: 2400, description: "Squid ink, parmesan" },
  { category: "Desserts", name: "Black Velvet Cake", priceCents: 1400, description: "Espresso ganache" },
  { category: "Desserts", name: "Citrus Halo", priceCents: 1200, description: "Yuzu mousse" },
  { category: "Desserts", name: "Noir Cheesecake", priceCents: 1300, description: "Charcoal crust" },
  { category: "Desserts", name: "Cocoa Sphere", priceCents: 1500, description: "Molten center" },
  { category: "Beverages", name: "VANTA Tonic", priceCents: 900, description: "Juniper, black lime" },
  { category: "Beverages", name: "Midnight Espresso", priceCents: 700, description: "Single origin" },
  { category: "Beverages", name: "Velvet Latte", priceCents: 850, description: "Oat milk" },
  { category: "Beverages", name: "Smoked Tea", priceCents: 750, description: "Lapsang infusion" },
  { category: "Beverages", name: "Sparkling Rose", priceCents: 1100, description: "Blanc de noirs" },
  { category: "Starters", name: "Oyster Trio", priceCents: 1900, description: "Yuzu mignonette" },
  { category: "Mains", name: "Heritage Chicken", priceCents: 2800, description: "Truffle jus" }
];

async function seedRoles(orgId: string) {
  for (const role of roles) {
    await prisma.role.upsert({
      where: { orgId_name: { orgId, name: role } },
      update: {},
      create: { name: role, orgId }
    });
  }
}

async function getRoleId(orgId: string, name: typeof roles[number]) {
  const role = await prisma.role.findUnique({
    where: { orgId_name: { orgId, name } }
  });
  return role?.id ?? "";
}

async function seedMeta(orgId: string) {
  const model = await prisma.metaModel.upsert({
    where: { orgId_slug: { orgId, slug: "vendors" } },
    update: {},
    create: {
      orgId,
      name: "Vendors",
      slug: "vendors",
      label: "Vendors",
      category: "Operations",
      icon: "building"
    }
  });

  const fieldDefs = [
    { name: "name", label: "Name", type: "text", required: true, order: 1 },
    { name: "email", label: "Email", type: "text", required: false, order: 2 },
    { name: "phone", label: "Phone", type: "text", required: false, order: 3 },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: JSON.stringify({ values: ["active", "inactive"] }),
      defaultValue: JSON.stringify("active"),
      order: 4
    }
  ];

  for (const def of fieldDefs) {
    await prisma.metaField.upsert({
      where: { orgId_modelId_name: { orgId, modelId: model.id, name: def.name } },
      update: {},
      create: { orgId, modelId: model.id, ...def }
    });
  }

  await prisma.metaRecord.upsert({
    where: { orgId_modelId_seq: { orgId, modelId: model.id, seq: "VND-001" } },
    update: {},
    create: {
      orgId,
      modelId: model.id,
      seq: "VND-001",
      status: "published",
      data: JSON.stringify({
        name: "Midnight Provisions",
        email: "hello@midnight.local",
        phone: "+1 555 101 2020",
        status: "active"
      })
    }
  });
}

async function seedMenu(orgId: string) {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { orgId_name: { orgId, name: category.name } },
      update: {},
      create: { ...category, orgId }
    });
  }

  const categoryMap = await prisma.category.findMany({ where: { orgId } });
  const categoryId = (name: string) => categoryMap.find((cat) => cat.name === name)?.id ?? "";

  const sizeGroup = await prisma.modifierGroup.upsert({
    where: { orgId_name: { orgId, name: "Size" } },
    update: {},
    create: {
      name: "Size",
      orgId,
      minSelect: 1,
      maxSelect: 1,
      options: {
        create: [
          { name: "Small", priceCents: 0, orgId },
          { name: "Medium", priceCents: 200, orgId },
          { name: "Large", priceCents: 400, orgId }
        ]
      }
    }
  });

  const tempGroup = await prisma.modifierGroup.upsert({
    where: { orgId_name: { orgId, name: "Temperature" } },
    update: {},
    create: {
      name: "Temperature",
      orgId,
      minSelect: 1,
      maxSelect: 1,
      options: {
        create: [
          { name: "Iced", priceCents: 0, orgId },
          { name: "Warm", priceCents: 0, orgId }
        ]
      }
    }
  });

  const sauceGroup = await prisma.modifierGroup.upsert({
    where: { orgId_name: { orgId, name: "Sauce" } },
    update: {},
    create: {
      name: "Sauce",
      orgId,
      minSelect: 0,
      maxSelect: 2,
      options: {
        create: [
          { name: "Truffle Jus", priceCents: 200, orgId },
          { name: "Peppercorn", priceCents: 150, orgId },
          { name: "Miso Butter", priceCents: 150, orgId }
        ]
      }
    }
  });

  const toppingGroup = await prisma.modifierGroup.upsert({
    where: { orgId_name: { orgId, name: "Toppings" } },
    update: {},
    create: {
      name: "Toppings",
      orgId,
      minSelect: 0,
      maxSelect: 3,
      options: {
        create: [
          { name: "Berries", priceCents: 200, orgId },
          { name: "Gold Dust", priceCents: 300, orgId },
          { name: "Pistachio", priceCents: 150, orgId },
          { name: "Vanilla", priceCents: 150, orgId }
        ]
      }
    }
  });

  const groupMap = {
    Size: sizeGroup.id,
    Temperature: tempGroup.id,
    Sauce: sauceGroup.id,
    Toppings: toppingGroup.id
  } as const;

  for (const item of items) {
    const created = await prisma.item.upsert({
      where: { orgId_name: { orgId, name: item.name } },
      update: {},
      create: {
        name: item.name,
        description: item.description,
        priceCents: item.priceCents,
        categoryId: categoryId(item.category),
        orgId
      }
    });

    const groupLinks: string[] = [];
    if (item.category === "Beverages") {
      groupLinks.push(groupMap.Size, groupMap.Temperature);
    }
    if (item.category === "Mains") {
      groupLinks.push(groupMap.Sauce);
    }
    if (item.category === "Desserts") {
      groupLinks.push(groupMap.Toppings);
    }

    for (const groupId of groupLinks) {
      await prisma.itemModifierGroup.upsert({
        where: {
          orgId_itemId_groupId: { orgId, itemId: created.id, groupId }
        },
        update: {},
        create: {
          orgId,
          itemId: created.id,
          groupId
        }
      });
    }
  }

  await prisma.taxRule.upsert({
    where: { orgId_name: { orgId, name: "City Tax" } },
    update: {},
    create: {
      name: "City Tax",
      rate: 0.085,
      inclusive: false,
      active: true,
      orgId
    }
  });

  await prisma.serviceChargeRule.upsert({
    where: { orgId_name: { orgId, name: "Service Charge" } },
    update: {},
    create: {
      name: "Service Charge",
      rate: 0.1,
      dineInOnly: true,
      active: true,
      orgId
    }
  });
}

async function seedOrg(org: (typeof orgs)[number], makeSuperAdmin = false) {
  const createdOrg = await prisma.organization.upsert({
    where: { slug: org.slug },
    update: { name: org.name },
    create: { name: org.name, slug: org.slug }
  });

  await seedRoles(createdOrg.id);

  const ownerRoleId = await getRoleId(createdOrg.id, "OWNER");
  const waiterRoleId = await getRoleId(createdOrg.id, "WAITER");
  const kitchenRoleId = await getRoleId(createdOrg.id, "KITCHEN");

  const adminPasswordHash = await bcrypt.hash(defaultAdminPassword, 10);

  const orgAdmin = await prisma.user.upsert({
    where: { email: `admin@${org.slug}.local` },
    update: {
      name: `${org.name} Admin`,
      orgId: createdOrg.id,
      roleId: ownerRoleId,
      pin: "1111",
      passwordHash: adminPasswordHash
    },
    create: {
      name: `${org.name} Admin`,
      email: `admin@${org.slug}.local`,
      passwordHash: adminPasswordHash,
      pin: "1111",
      roleId: ownerRoleId,
      orgId: createdOrg.id
    }
  });

  await prisma.user.upsert({
    where: { orgId_pin: { orgId: createdOrg.id, pin: "2222" } },
    update: {
      name: `${org.name} Waiter 1`,
      roleId: waiterRoleId
    },
    create: {
      name: `${org.name} Waiter 1`,
      pin: "2222",
      roleId: waiterRoleId,
      orgId: createdOrg.id
    }
  });

  await prisma.user.upsert({
    where: { orgId_pin: { orgId: createdOrg.id, pin: "3333" } },
    update: {
      name: `${org.name} Waiter 2`,
      roleId: waiterRoleId
    },
    create: {
      name: `${org.name} Waiter 2`,
      pin: "3333",
      roleId: waiterRoleId,
      orgId: createdOrg.id
    }
  });

  await prisma.user.upsert({
    where: { orgId_pin: { orgId: createdOrg.id, pin: "4444" } },
    update: {
      name: `${org.name} Kitchen`,
      roleId: kitchenRoleId
    },
    create: {
      name: `${org.name} Kitchen`,
      pin: "4444",
      roleId: kitchenRoleId,
      orgId: createdOrg.id
    }
  });

  if (makeSuperAdmin) {
    await prisma.user.upsert({
      where: { email: "admin@vanta.os" },
      update: {
        name: "Ari Vanta",
        orgId: createdOrg.id,
        roleId: ownerRoleId,
        pin: "9000",
        passwordHash: adminPasswordHash,
        isSuperAdmin: true
      },
      create: {
        name: "Ari Vanta",
        email: "admin@vanta.os",
        passwordHash: adminPasswordHash,
        pin: "9000",
        roleId: ownerRoleId,
        orgId: createdOrg.id,
        isSuperAdmin: true
      }
    });
  }

  await prisma.branch.upsert({
    where: { orgId_name: { orgId: createdOrg.id, name: org.branchName } },
    update: {},
    create: {
      name: org.branchName,
      orgId: createdOrg.id,
      areas: {
        create: org.areas.map((areaName, areaIndex) => ({
          name: areaName,
          orgId: createdOrg.id,
          tables: {
            create: Array.from({ length: 6 }, (_, index) => ({
              name: `${areaIndex === 0 ? "A" : "B"}${index + 1}`,
              orgId: createdOrg.id
            }))
          }
        }))
      }
    }
  });

  await seedMeta(createdOrg.id);
  await seedMenu(createdOrg.id);

  await prisma.auditLog.create({
    data: {
      orgId: createdOrg.id,
      actorId: orgAdmin.id,
      action: "seed.complete",
      entity: "system",
      entityId: createdOrg.id,
      afterJson: JSON.stringify({ org: createdOrg.name })
    }
  });
}

async function main() {
  for (const org of orgs) {
    await seedOrg(org, org.slug === "rubys");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
