import { PrismaClient, SPKStatus, UserRole } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

function normalizeDepartmentName(name: string) {
  return name.trim().toLowerCase();
}

function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function date(value: string) {
  return new Date(value);
}

type SeedSpk = {
  noSpk: string;
  judulSpk: string;
  mulai: string;
  selesaiTarget?: string;
  selesaiActual?: string;
  nilaiSpk: string;
  realisasiAktual: string;
  purchaseRequest?: string;
  releaseOrder?: string;
  serviceAcceptance?: string;
  area?: string;
  statusSpk: SPKStatus;
  progressSpk: number;
};

type SeedContract = {
  contractNo: string;
  title: string;
  vendorName?: string;
  startDate?: string;
  endDate?: string;
  contractValue?: string;
  description?: string;
  spks: SeedSpk[];
};

type SeedDepartment = {
  name: string;
  contracts: SeedContract[];
};

const departments: SeedDepartment[] = [
  {
    name: "Inspection",
    contracts: [
      {
        contractNo: "INSP-2026-001",
        title: "Annual Inspection Services for Field Equipment",
        vendorName: "PT Inspectindo",
        startDate: "2026-01-10",
        endDate: "2026-12-20",
        contractValue: "1800000000",
        description: "Routine inspection for static and rotating equipment.",
        spks: [
          {
            noSpk: "SPK-INSP-001",
            judulSpk: "Pressure Vessel Internal Inspection",
            mulai: "2026-01-15",
            selesaiTarget: "2026-03-31",
            nilaiSpk: "450000000",
            realisasiAktual: "180000000",
            purchaseRequest: "PR-INSP-001",
            releaseOrder: "RO-INSP-001",
            area: "North Field",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 55,
          },
          {
            noSpk: "SPK-INSP-002",
            judulSpk: "Tank Roof and Shell Inspection",
            mulai: "2026-02-01",
            selesaiTarget: "2026-04-15",
            nilaiSpk: "300000000",
            realisasiAktual: "300000000",
            purchaseRequest: "PR-INSP-002",
            releaseOrder: "RO-INSP-002",
            serviceAcceptance: "BAST-INSP-002",
            area: "Central Station",
            statusSpk: SPKStatus.COMPLETED,
            progressSpk: 100,
            selesaiActual: "2026-04-12",
          },
          {
            noSpk: "SPK-INSP-003",
            judulSpk: "Pipeline Visual and Thickness Survey",
            mulai: "2026-04-10",
            selesaiTarget: "2026-12-15",
            nilaiSpk: "250000000",
            realisasiAktual: "70000000",
            purchaseRequest: "PR-INSP-003",
            area: "South Corridor",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 25,
          },
        ],
      },
      {
        contractNo: "INSP-2026-002",
        title: "Safety Device Inspection Program",
        vendorName: "PT Safeguard Teknik",
        startDate: "2026-02-05",
        endDate: "2026-11-30",
        contractValue: "950000000",
        description: "Inspection for relief valves and safety devices.",
        spks: [
          {
            noSpk: "SPK-INSP-004",
            judulSpk: "PSV Inspection and Certification",
            mulai: "2026-02-12",
            selesaiTarget: "2026-05-30",
            nilaiSpk: "200000000",
            realisasiAktual: "110000000",
            purchaseRequest: "PR-INSP-004",
            releaseOrder: "RO-INSP-004",
            area: "Processing Plant",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 55,
          },
          {
            noSpk: "SPK-INSP-005",
            judulSpk: "Fire Protection Equipment Inspection",
            mulai: "2026-03-01",
            selesaiTarget: "2026-03-25",
            nilaiSpk: "180000000",
            realisasiAktual: "50000000",
            purchaseRequest: "PR-INSP-005",
            area: "Utility Area",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 30,
          },
        ],
      },
    ],
  },
  {
    name: "Integrity",
    contracts: [
      {
        contractNo: "INTG-2026-001",
        title: "Pipeline Integrity Management Services",
        vendorName: "PT Integrity Nusantara",
        startDate: "2026-01-08",
        endDate: "2026-12-31",
        contractValue: "2400000000",
        description: "Integrity assessment and monitoring for pipelines.",
        spks: [
          {
            noSpk: "SPK-INTG-001",
            judulSpk: "Corrosion Monitoring Installation",
            mulai: "2026-01-20",
            selesaiTarget: "2026-05-31",
            nilaiSpk: "500000000",
            realisasiAktual: "240000000",
            purchaseRequest: "PR-INTG-001",
            releaseOrder: "RO-INTG-001",
            area: "Main Trunkline",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 60,
          },
          {
            noSpk: "SPK-INTG-002",
            judulSpk: "ILI Data Review and Assessment",
            mulai: "2026-02-10",
            selesaiTarget: "2026-04-10",
            nilaiSpk: "650000000",
            realisasiAktual: "170000000",
            purchaseRequest: "PR-INTG-002",
            area: "Export Line",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 35,
          },
        ],
      },
      {
        contractNo: "INTG-2026-002",
        title: "Structure Integrity Evaluation Program",
        vendorName: "PT Rekayasa Ketahanan",
        startDate: "2026-03-01",
        endDate: "2026-10-30",
        contractValue: "1100000000",
        description: "Integrity review of support structures and platforms.",
        spks: [
          {
            noSpk: "SPK-INTG-003",
            judulSpk: "Structural Assessment of Pipe Rack",
            mulai: "2026-03-05",
            selesaiTarget: "2026-12-10",
            nilaiSpk: "300000000",
            realisasiAktual: "100000000",
            purchaseRequest: "PR-INTG-003",
            releaseOrder: "RO-INTG-003",
            area: "Pipe Rack Area",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 40,
          },
          {
            noSpk: "SPK-INTG-004",
            judulSpk: "Support Foundation Integrity Review",
            mulai: "2026-03-15",
            selesaiTarget: "2026-04-20",
            nilaiSpk: "250000000",
            realisasiAktual: "20000000",
            purchaseRequest: "PR-INTG-004",
            area: "Foundation Zone",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 15,
          },
        ],
      },
    ],
  },
  {
    name: "QA/QC",
    contracts: [
      {
        contractNo: "QAQC-2026-001",
        title: "Quality Assurance and Welding Surveillance",
        vendorName: "PT Kualitas Prima",
        startDate: "2026-01-12",
        endDate: "2026-09-30",
        contractValue: "1250000000",
        description:
          "QA/QC and surveillance support for fabrication and installation.",
        spks: [
          {
            noSpk: "SPK-QAQC-001",
            judulSpk: "Welding Inspection for Fabrication Lot A",
            mulai: "2026-01-20",
            selesaiTarget: "2026-04-20",
            nilaiSpk: "280000000",
            realisasiAktual: "280000000",
            purchaseRequest: "PR-QAQC-001",
            releaseOrder: "RO-QAQC-001",
            serviceAcceptance: "BAST-QAQC-001",
            area: "Fabrication Yard",
            statusSpk: SPKStatus.COMPLETED,
            progressSpk: 100,
            selesaiActual: "2026-04-18",
          },
          {
            noSpk: "SPK-QAQC-002",
            judulSpk: "NDT Witnessing Program",
            mulai: "2026-02-05",
            selesaiTarget: "2026-05-25",
            nilaiSpk: "320000000",
            realisasiAktual: "140000000",
            purchaseRequest: "PR-QAQC-002",
            area: "Workshop",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 45,
          },
        ],
      },
      {
        contractNo: "QAQC-2026-002",
        title: "Material Receiving and Quality Control Support",
        vendorName: "PT Verifikasi Mutu",
        startDate: "2026-02-01",
        endDate: "2026-12-01",
        contractValue: "900000000",
        description: "QA/QC support for incoming material verification.",
        spks: [
          {
            noSpk: "SPK-QAQC-003",
            judulSpk: "Incoming Material Verification Batch 1",
            mulai: "2026-02-12",
            selesaiTarget: "2026-03-28",
            nilaiSpk: "180000000",
            realisasiAktual: "70000000",
            purchaseRequest: "PR-QAQC-003",
            area: "Warehouse",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 40,
          },
          {
            noSpk: "SPK-QAQC-004",
            judulSpk: "Vendor Document Review Support",
            mulai: "2026-03-01",
            selesaiTarget: "2026-11-30",
            nilaiSpk: "150000000",
            realisasiAktual: "50000000",
            purchaseRequest: "PR-QAQC-004",
            area: "Document Control",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 25,
          },
        ],
      },
    ],
  },
  {
    name: "Construction",
    contracts: [
      {
        contractNo: "CONS-2026-001",
        title: "Building Renovation Phase 1",
        vendorName: "PT Bangun Karya",
        startDate: "2026-01-05",
        endDate: "2026-08-31",
        contractValue: "950000000",
        description: "Office and support building renovation works.",
        spks: [
          {
            noSpk: "SPK-CONS-001",
            judulSpk: "Civil Works for Main Office",
            mulai: "2026-01-15",
            selesaiTarget: "2026-05-30",
            nilaiSpk: "250000000",
            realisasiAktual: "140000000",
            purchaseRequest: "PR-CONS-001",
            releaseOrder: "RO-CONS-001",
            area: "Main Office",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 55,
          },
          {
            noSpk: "SPK-CONS-002",
            judulSpk: "Interior Renovation of Control Room",
            mulai: "2026-02-01",
            selesaiTarget: "2026-05-31",
            nilaiSpk: "180000000",
            realisasiAktual: "180000000",
            purchaseRequest: "PR-CONS-002",
            releaseOrder: "RO-CONS-002",
            serviceAcceptance: "BAST-CONS-002",
            area: "Control Room",
            statusSpk: SPKStatus.COMPLETED,
            progressSpk: 100,
            selesaiActual: "2026-05-20",
          },
        ],
      },
      {
        contractNo: "CONS-2026-002",
        title: "Civil and Building Repair Works",
        vendorName: "PT Struktur Mandiri",
        startDate: "2026-02-10",
        endDate: "2026-11-30",
        contractValue: "1800000000",
        description: "Repair works for buildings and civil structures.",
        spks: [
          {
            noSpk: "SPK-CONS-003",
            judulSpk: "Drainage and Pavement Improvement",
            mulai: "2026-02-20",
            selesaiTarget: "2026-04-15",
            nilaiSpk: "350000000",
            realisasiAktual: "160000000",
            purchaseRequest: "PR-CONS-003",
            area: "Utility Access Road",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 50,
          },
          {
            noSpk: "SPK-CONS-004",
            judulSpk: "Warehouse Structural Repair",
            mulai: "2026-03-01",
            selesaiTarget: "2026-03-30",
            nilaiSpk: "420000000",
            realisasiAktual: "20000000",
            purchaseRequest: "PR-CONS-004",
            area: "Warehouse",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 15,
          },
          {
            noSpk: "SPK-CONS-005",
            judulSpk: "Workshop Roofing Replacement",
            mulai: "2026-03-10",
            selesaiTarget: "2026-12-20",
            nilaiSpk: "300000000",
            realisasiAktual: "30000000",
            purchaseRequest: "PR-CONS-005",
            area: "Workshop",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 20,
          },
        ],
      },
    ],
  },
  {
    name: "Engineering",
    contracts: [
      {
        contractNo: "ENG-2026-001",
        title: "Engineering Study and Design Services",
        vendorName: "PT Rekayasa Teknik",
        startDate: "2026-01-06",
        endDate: "2026-10-31",
        contractValue: "1600000000",
        description: "Engineering support for brownfield modifications.",
        spks: [
          {
            noSpk: "SPK-ENG-001",
            judulSpk: "Process Design Package Update",
            mulai: "2026-01-18",
            selesaiTarget: "2026-05-20",
            nilaiSpk: "300000000",
            realisasiAktual: "120000000",
            purchaseRequest: "PR-ENG-001",
            area: "Process Engineering",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 45,
          },
          {
            noSpk: "SPK-ENG-002",
            judulSpk: "Piping Stress Review",
            mulai: "2026-02-01",
            selesaiTarget: "2026-04-05",
            nilaiSpk: "220000000",
            realisasiAktual: "90000000",
            purchaseRequest: "PR-ENG-002",
            area: "Piping",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 35,
          },
        ],
      },
      {
        contractNo: "ENG-2026-002",
        title: "Detailed Engineering Support for Facility Upgrade",
        vendorName: "PT Inovasi Rekayasa",
        startDate: "2026-02-15",
        endDate: "2026-12-15",
        contractValue: "2100000000",
        description: "Multi-discipline engineering support.",
        spks: [
          {
            noSpk: "SPK-ENG-003",
            judulSpk: "Electrical Single Line Diagram Update",
            mulai: "2026-02-20",
            selesaiTarget: "2026-06-15",
            nilaiSpk: "190000000",
            realisasiAktual: "70000000",
            purchaseRequest: "PR-ENG-003",
            area: "Electrical",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 35,
          },
          {
            noSpk: "SPK-ENG-004",
            judulSpk: "Instrumentation Hook-Up Design",
            mulai: "2026-03-05",
            selesaiTarget: "2026-03-29",
            nilaiSpk: "250000000",
            realisasiAktual: "40000000",
            purchaseRequest: "PR-ENG-004",
            area: "Instrumentation",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 20,
          },
          {
            noSpk: "SPK-ENG-005",
            judulSpk: "Plot Plan and Layout Revision",
            mulai: "2026-03-10",
            selesaiTarget: "2026-12-30",
            nilaiSpk: "150000000",
            realisasiAktual: "10000000",
            purchaseRequest: "PR-ENG-005",
            area: "Civil Engineering",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 10,
          },
        ],
      },
    ],
  },
  {
    name: "MPE",
    contracts: [
      {
        contractNo: "MPE-2026-001",
        title: "Mechanical Preventive Maintenance Program",
        vendorName: "PT Mekanika Prima",
        startDate: "2026-01-10",
        endDate: "2026-12-10",
        contractValue: "1700000000",
        description:
          "Preventive maintenance services for mechanical equipment.",
        spks: [
          {
            noSpk: "SPK-MPE-001",
            judulSpk: "Pump Overhaul Program Batch 1",
            mulai: "2026-01-22",
            selesaiTarget: "2026-05-25",
            nilaiSpk: "350000000",
            realisasiAktual: "190000000",
            purchaseRequest: "PR-MPE-001",
            area: "Pump House",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 60,
          },
          {
            noSpk: "SPK-MPE-002",
            judulSpk: "Compressor Preventive Maintenance",
            mulai: "2026-02-05",
            selesaiTarget: "2026-04-12",
            nilaiSpk: "280000000",
            realisasiAktual: "110000000",
            purchaseRequest: "PR-MPE-002",
            area: "Compression Area",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 40,
          },
        ],
      },
      {
        contractNo: "MPE-2026-002",
        title: "Rotating Equipment Maintenance Support",
        vendorName: "PT Rotasi Teknik",
        startDate: "2026-03-01",
        endDate: "2026-11-20",
        contractValue: "1200000000",
        description: "Maintenance support for rotating equipment.",
        spks: [
          {
            noSpk: "SPK-MPE-003",
            judulSpk: "Blower Maintenance Activity",
            mulai: "2026-03-08",
            selesaiTarget: "2026-12-05",
            nilaiSpk: "200000000",
            realisasiAktual: "70000000",
            purchaseRequest: "PR-MPE-003",
            area: "Utilities",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 30,
          },
          {
            noSpk: "SPK-MPE-004",
            judulSpk: "Cooling Fan Balancing and Repair",
            mulai: "2026-03-12",
            selesaiTarget: "2026-03-26",
            nilaiSpk: "180000000",
            realisasiAktual: "15000000",
            purchaseRequest: "PR-MPE-004",
            area: "Cooling System",
            statusSpk: SPKStatus.IN_PROGRESS,
            progressSpk: 12,
          },
        ],
      },
    ],
  },
];

async function main() {
  const superAdminEmail = "superadmin@company.com";

  let superAdmin = await prisma.user.findUnique({
    where: { email: superAdminEmail },
  });

  if (!superAdmin) {
    const hashedPassword = await bcrypt.hash("12345678", 10);

    superAdmin = await prisma.user.create({
      data: {
        name: "Super Admin",
        email: superAdminEmail,
        password: hashedPassword,
        role: UserRole.SUPERADMIN,
      },
    });
  }

  for (const dept of departments) {
    const normalized = normalizeDepartmentName(dept.name);
    const slug = slugify(dept.name);

    const department = await prisma.department.upsert({
      where: { normalized },
      update: {
        name: dept.name,
        slug,
      },
      create: {
        name: dept.name,
        normalized,
        slug,
      },
    });

    for (const contractItem of dept.contracts) {
      const contract = await prisma.contract.upsert({
        where: { contractNo: contractItem.contractNo },
        update: {
          title: contractItem.title,
          vendorName: contractItem.vendorName,
          startDate: contractItem.startDate
            ? date(contractItem.startDate)
            : null,
          endDate: contractItem.endDate ? date(contractItem.endDate) : null,
          contractValue: contractItem.contractValue ?? null,
          description: contractItem.description,
          departmentId: department.id,
          updatedById: superAdmin.id,
          updatedByName: superAdmin.name ?? superAdmin.email,
        },
        create: {
          contractNo: contractItem.contractNo,
          title: contractItem.title,
          vendorName: contractItem.vendorName,
          startDate: contractItem.startDate
            ? date(contractItem.startDate)
            : null,
          endDate: contractItem.endDate ? date(contractItem.endDate) : null,
          contractValue: contractItem.contractValue ?? null,
          description: contractItem.description,
          departmentId: department.id,
          createdById: superAdmin.id,
          createdByName: superAdmin.name ?? superAdmin.email,
          updatedById: superAdmin.id,
          updatedByName: superAdmin.name ?? superAdmin.email,
        },
      });

      for (const spkItem of contractItem.spks) {
        await prisma.sPK.upsert({
          where: { noSpk: spkItem.noSpk },
          update: {
            judulSpk: spkItem.judulSpk,
            departmentId: department.id,
            contractId: contract.id,
            mulai: date(spkItem.mulai),
            selesaiTarget: spkItem.selesaiTarget
              ? date(spkItem.selesaiTarget)
              : null,
            selesaiActual: spkItem.selesaiActual
              ? date(spkItem.selesaiActual)
              : null,
            nilaiSpk: spkItem.nilaiSpk,
            realisasiAktual: spkItem.realisasiAktual,
            purchaseRequest: spkItem.purchaseRequest,
            releaseOrder: spkItem.releaseOrder,
            serviceAcceptance: spkItem.serviceAcceptance,
            area: spkItem.area,
            statusSpk: spkItem.statusSpk,
            progressSpk: spkItem.progressSpk,
            updatedById: superAdmin.id,
            updatedByName: superAdmin.name ?? superAdmin.email,
          },
          create: {
            noSpk: spkItem.noSpk,
            judulSpk: spkItem.judulSpk,
            departmentId: department.id,
            contractId: contract.id,
            mulai: date(spkItem.mulai),
            selesaiTarget: spkItem.selesaiTarget
              ? date(spkItem.selesaiTarget)
              : null,
            selesaiActual: spkItem.selesaiActual
              ? date(spkItem.selesaiActual)
              : null,
            nilaiSpk: spkItem.nilaiSpk,
            realisasiAktual: spkItem.realisasiAktual,
            purchaseRequest: spkItem.purchaseRequest,
            releaseOrder: spkItem.releaseOrder,
            serviceAcceptance: spkItem.serviceAcceptance,
            area: spkItem.area,
            statusSpk: spkItem.statusSpk,
            progressSpk: spkItem.progressSpk,
            createdById: superAdmin.id,
            createdByName: superAdmin.name ?? superAdmin.email,
            updatedById: superAdmin.id,
            updatedByName: superAdmin.name ?? superAdmin.email,
          },
        });
      }
    }
  }

  console.log(
    "✅ Seed completed successfully with delayed, on-time, and completed SPKs",
  );
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
