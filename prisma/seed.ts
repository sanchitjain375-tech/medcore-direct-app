import { PrismaClient, EstablishmentType, RegulatoryClass } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MedCore Direct database (with clearly marked DEMO records)...");

  const adminPassword = await bcrypt.hash("Admin@Demo123", 10);
  const customerPassword = await bcrypt.hash("Customer@Demo123", 10);

  // 1. Warehouse (West Delhi Hub)
  const warehouse = await prisma.warehouse.upsert({
    where: { code: "DEL-WEST-01" },
    update: {},
    create: {
      code: "DEL-WEST-01",
      name: "West Delhi Fulfilment Hub (DEMO)",
      city: "New Delhi",
      state: "Delhi",
      address: "Plot 14, Industrial Area, Kirti Nagar, New Delhi",
      pincode: "110015",
      isActive: true,
      isDemo: true,
    },
  });

  // 2. Serviceable PIN Codes (Phase 1: West Delhi)
  const westDelhiPincodes = [
    { pincode: "110026", areaName: "Punjabi Bagh", express: true, urgent: true },
    { pincode: "110063", areaName: "Paschim Vihar", express: true, urgent: true },
    { pincode: "110058", areaName: "Janakpuri", express: true, urgent: false },
    { pincode: "110059", areaName: "Uttam Nagar", express: true, urgent: false },
    { pincode: "110018", areaName: "Vikaspuri", express: true, urgent: true },
    { pincode: "110027", areaName: "Rajouri Garden / Subhash Nagar", express: true, urgent: true },
    { pincode: "110015", areaName: "Moti Nagar / Kirti Nagar", express: true, urgent: true },
    { pincode: "110034", areaName: "Pitampura", express: true, urgent: false },
  ];

  for (const p of westDelhiPincodes) {
    await prisma.serviceablePincode.upsert({
      where: { pincode: p.pincode },
      update: {},
      create: {
        pincode: p.pincode,
        areaName: p.areaName,
        city: "New Delhi",
        state: "Delhi",
        warehouseId: warehouse.id,
        standardDeliveryFee: 49,
        expressDeliveryFee: 119,
        urgentDeliveryFee: 199,
        expressAvailable: p.express,
        urgentAvailable: p.urgent,
        isActive: true,
        isDemo: true,
      },
    });
  }

  // 3. Super Admin
  await prisma.user.upsert({
    where: { email: "admin@medcoredirect.demo" },
    update: {},
    create: {
      email: "admin@medcoredirect.demo",
      mobile: "9999900000",
      passwordHash: adminPassword,
      fullName: "Demo Super Admin",
      role: "SUPER_ADMIN",
      isDemo: true,
    },
  });

  // 4. 5 Demo Categories
  const categoryData = [
    { name: "Laboratory Consumables", slug: "laboratory-consumables", iconName: "FlaskConical", sortOrder: 1 },
    { name: "Surgical & Medical Disposables", slug: "surgical-disposables", iconName: "ShieldCheck", sortOrder: 2 },
    { name: "Diagnostic Test Kits", slug: "diagnostic-test-kits", iconName: "TestTube2", sortOrder: 3 },
    { name: "Laboratory Reagents & Chemicals", slug: "reagents-chemicals", iconName: "Droplets", sortOrder: 4 },
    { name: "Veterinary Supplies", slug: "veterinary-supplies", iconName: "Stethoscope", sortOrder: 5 },
  ];

  const categories = [];
  for (const c of categoryData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, isDemo: true },
    });
    categories.push(cat);
  }

  // 5. 10 Demo Brands
  const brandNames = [
    "MedSafe DEMO",
    "LabPure DEMO",
    "BioVax DEMO",
    "CareTouch DEMO",
    "DiagnoPro DEMO",
    "SterilPlus DEMO",
    "ClinixLab DEMO",
    "VetCare DEMO",
    "AccuTest DEMO",
    "MicroFlow DEMO",
  ];

  const brands = [];
  for (const name of brandNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const brand = await prisma.brand.upsert({
      where: { slug },
      update: {},
      create: { name, slug, isDemo: true },
    });
    brands.push(brand);
  }

  // Demo Manufacturer
  const manufacturer = await prisma.manufacturer.upsert({
    where: { name: "Demo Healthcare Manufacturing Ltd." },
    update: {},
    create: {
      name: "Demo Healthcare Manufacturing Ltd.",
      country: "India",
      licenceInfo: "DEMO_ONLY_NOT_FOR_LIVE_REGULATORY_USE",
      isDemo: true,
    },
  });

  // 6. 5 Demo Internal Suppliers (Admin-only)
  const suppliers = [];
  for (let i = 1; i <= 5; i++) {
    const sup = await prisma.supplier.create({
      data: {
        businessName: `Demo Supplier ${i} Pvt. Ltd.`,
        contactPerson: `Procurement Contact ${i}`,
        phone: `981100000${i}`,
        email: `supplier${i}@demo.example`,
        address: `Industrial Estate Phase ${i}, Delhi NCR`,
        gstin: null,
        categoriesSupplied: [categories[i - 1].name],
        brandsSupplied: [brands[i - 1].name],
        paymentTerms: "15 Days Net",
        deliveryTerms: "24-48h to West Delhi Hub",
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
    });
    suppliers.push(sup);
  }

  // 7. 50 Demo Products + Variants + FEFO Batches
  const baseNames = [
    "Disposable Nitrile Examination Gloves",
    "Latex Powder-Free Examination Gloves",
    "EDTA K2 Blood Collection Tubes 3ml",
    "Plain Clot Activator Tubes 5ml",
    "Gel Separator SST Tubes 4ml",
    "Disposable Syringe 5ml with Needle",
    "Disposable Syringe 2ml with Needle",
    "Micropipette Tips 1000uL",
    "Centrifuge Tubes 15ml Conical",
    "Glass Microscope Slides 75x25mm",
  ];

  const createdVariants = [];
  for (let i = 0; i < 50; i++) {
    const cat = categories[i % categories.length];
    const brand = brands[i % brands.length];
    const baseName = baseNames[i % baseNames.length];
    const productName = `${baseName} (DEMO #${i + 1})`;
    const slug = `demo-product-${i + 1}`;
    const regClass: RegulatoryClass =
      cat.slug === "diagnostic-test-kits" ? "IVD_DEVICE" : "GENERAL_CONSUMABLE";

    const product = await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: productName,
        slug,
        description: `DEMO product record #${i + 1} for ${cat.name}. Replace with verified catalogue data before launch.`,
        categoryId: cat.id,
        brandId: brand.id,
        manufacturerId: manufacturer.id,
        hsnCode: "90189099",
        gstRate: 12,
        regulatoryClass: regClass,
        approvalStatus: "APPROVED",
        isPublished: true,
        isFeatured: i < 8,
        isDemo: true,
      },
    });

    const sellingPrice = 180 + (i % 10) * 45;
    const variant = await prisma.productVariant.upsert({
      where: { sku: `DEMO-SKU-${String(i + 1).padStart(3, "0")}` },
      update: {},
      create: {
        productId: product.id,
        sku: `DEMO-SKU-${String(i + 1).padStart(3, "0")}`,
        variantName: i % 2 === 0 ? "Medium / Box of 100" : "Large / Box of 100",
        packSizeLabel: "Box of 100",
        unitsPerPack: 100,
        unitOfMeasure: "piece",
        moq: 1,
        material: i % 2 === 0 ? "Nitrile" : "Latex",
        size: i % 2 === 0 ? "Medium" : "Large",
        powderedSpec: "Powder-Free",
        sterileSpec: "Non-Sterile",
        sellingPrice,
        minSellingPrice: sellingPrice - 20,
        isDemo: true,
      },
    });
    createdVariants.push(variant);

    // Add valid FEFO batch
    const futureExpiry = new Date();
    futureExpiry.setDate(futureExpiry.getDate() + 180 + (i % 6) * 30);

    await prisma.inventoryBatch.create({
      data: {
        variantId: variant.id,
        warehouseId: warehouse.id,
        supplierId: suppliers[i % suppliers.length].id,
        batchNumber: `DEMO-BATCH-${i + 1}`,
        mfgDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        expiryDate: futureExpiry,
        qtyPurchased: 100,
        qtyAvailable: 100,
        purchasePrice: sellingPrice * 0.72,
        qcStatus: "PASSED",
        isDemo: true,
      },
    });
  }

  // 8. 5 Demo Healthcare Combos
  const comboDefs = [
    { name: "Basic Pathology Lab Starter Combo (DEMO)", slug: "basic-pathology-starter-demo", price: 1499 },
    { name: "Daily Lab Consumable Combo (DEMO)", slug: "daily-lab-consumable-demo", price: 1299 },
    { name: "Clinic Essentials Combo (DEMO)", slug: "clinic-essentials-demo", price: 999 },
    { name: "Veterinary Clinic Essentials Combo (DEMO)", slug: "vet-clinic-essentials-demo", price: 1199 },
    { name: "Advanced Laboratory Combo (DEMO)", slug: "advanced-lab-combo-demo", price: 2199 },
  ];

  for (let i = 0; i < comboDefs.length; i++) {
    const def = comboDefs[i];
    const combo = await prisma.comboBundle.upsert({
      where: { slug: def.slug },
      update: {},
      create: {
        name: def.name,
        slug: def.slug,
        description: "Curated DEMO bundle of approved healthcare consumables.",
        bundlePrice: def.price,
        isActive: true,
        isDemo: true,
      },
    });
    await prisma.comboBundleItem.createMany({
      data: [
        { comboId: combo.id, variantId: createdVariants[i * 2].id, quantity: 2 },
        { comboId: combo.id, variantId: createdVariants[i * 2 + 1].id, quantity: 2 },
      ],
    });
  }

  // 9. 10 Demo Customer Accounts
  const estTypes: EstablishmentType[] = [
    "DIAGNOSTIC_LAB",
    "PATHOLOGY_LAB",
    "HOSPITAL",
    "NURSING_HOME",
    "CLINIC",
    "INDEPENDENT_PRACTITIONER",
    "SAMPLE_COLLECTION_CENTRE",
    "VETERINARY_CLINIC",
    "VETERINARY_HOSPITAL",
    "OTHER_HEALTHCARE",
  ];

  for (let i = 0; i < 10; i++) {
    const email = `customer${i + 1}@medcoredirect.demo`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        mobile: `987650000${i}`,
        passwordHash: customerPassword,
        fullName: `Demo Manager ${i + 1}`,
        role: "CUSTOMER",
        isDemo: true,
      },
    });
    const profile = await prisma.customerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        businessName: `Demo Healthcare Facility ${i + 1}`,
        establishmentType: estTypes[i],
        ownerName: `Dr. Demo Owner ${i + 1}`,
        purchaseManagerName: `Manager ${i + 1}`,
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
    });
    await prisma.customerAddress.create({
      data: {
        customerId: profile.id,
        label: "Main Facility",
        addressLine1: `Plot ${i + 10}, Block B, Punjabi Bagh`,
        city: "New Delhi",
        state: "Delhi",
        pincode: westDelhiPincodes[i % westDelhiPincodes.length].pincode,
        isDefault: true,
      },
    });
  }

  // 10. WELCOME20 Coupon (First 20 successful orders)
  const now = new Date();
  const nextYear = new Date(now);
  nextYear.setFullYear(now.getFullYear() + 1);

  await prisma.coupon.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      description: "First-order offer for the first 20 successful healthcare facility orders",
      discountType: "PERCENT",
      discountValue: 10,
      maxDiscount: 500,
      minCartValue: 500,
      maxTotalRedemptions: 20,
      perCustomerLimit: 1,
      newCustomerOnly: true,
      validFrom: now,
      validUntil: nextYear,
      isActive: true,
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
