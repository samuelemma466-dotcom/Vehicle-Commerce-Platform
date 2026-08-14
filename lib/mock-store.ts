// In-memory Mock Data Store and Query Engine
// Provides full, resilient fallback when DATABASE_URL is not configured or during local development

export interface MockStoreState {
  users: any[];
  userProfiles: any[];
  userSessions: any[];
  organizations: any[];
  organizationMembers: any[];
  userRoleAssignments: any[];
  orgRoleAssignments: any[];
  roles: any[];
  permissions: any[];
  rolePermissions: any[];
  vehicleMasters: any[];
  vehicleListings: any[];
  vehicleMedias: any[];
  inspectionTemplates: any[];
  inspectionAssignments: any[];
  inspectionSessions: any[];
  inspectionItemEvaluations: any[];
  inspectionReports: any[];
  offers: any[];
  transactions: any[];
  transactionPayments: any[];
  transactionMilestones: any[];
  deliveryOrders: any[];
  documents: any[];
  disputes: any[];
  conversations: any[];
  conversationParticipants: any[];
  messages: any[];
  messageModerations: any[];
  auditLogs: any[];
  businessEvents: any[];
  securityEvents: any[];
  notifications: any[];
  systemSettings: any[];
  paymentAttempts: any[];
  paymentAllocations: any[];
}

// Initial seed data
const initialUsers = [
  {
    id: "usr_admin_001",
    email: "admin@autotrust.com",
    passwordHash: "DEMO_PASSWORD_HASH",
    globalRole: "SUPER_ADMIN",
    status: "ACTIVE",
    kycStatus: "APPROVED",
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01"),
  },
  {
    id: "usr_seller_001",
    email: "seller@autotrust.com",
    passwordHash: "DEMO_PASSWORD_HASH",
    globalRole: "REGULAR_USER",
    status: "ACTIVE",
    kycStatus: "APPROVED",
    createdAt: new Date("2025-01-05"),
    updatedAt: new Date("2025-01-05"),
  },
  {
    id: "usr_buyer_001",
    email: "buyer@autotrust.com",
    passwordHash: "DEMO_PASSWORD_HASH",
    globalRole: "REGULAR_USER",
    status: "ACTIVE",
    kycStatus: "APPROVED",
    createdAt: new Date("2025-01-10"),
    updatedAt: new Date("2025-01-10"),
  },
  {
    id: "usr_inspector_001",
    email: "inspector@autotrust.com",
    passwordHash: "DEMO_PASSWORD_HASH",
    globalRole: "INSPECTOR",
    status: "ACTIVE",
    kycStatus: "APPROVED",
    createdAt: new Date("2025-01-02"),
    updatedAt: new Date("2025-01-02"),
  },
];

const initialProfiles = [
  {
    id: "prof_admin_001",
    userId: "usr_admin_001",
    firstName: "Platform",
    lastName: "Administrator",
    fullName: "Platform Administrator",
    phone: "+1-800-555-0199",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    idType: "PASSPORT",
    idNumber: "P99827110",
    address: "AutoTrust Intermediary Custody HQ, 100 Financial Way",
    city: "New York",
    state: "NY",
    country: "USA",
  },
  {
    id: "prof_seller_001",
    userId: "usr_seller_001",
    firstName: "Marcus",
    lastName: "Sterling",
    fullName: "Marcus Sterling (Apex Motor Holdings)",
    phone: "+1-555-382-9901",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    idType: "DRIVERS_LICENSE",
    idNumber: "DL-CA-992019",
    address: "450 Dealership Plaza",
    city: "Los Angeles",
    state: "CA",
    country: "USA",
  },
  {
    id: "prof_buyer_001",
    userId: "usr_buyer_001",
    firstName: "Alex",
    lastName: "Morgan",
    fullName: "Alex Morgan",
    phone: "+1-555-234-5678",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    idType: "DRIVERS_LICENSE",
    idNumber: "DL-NY-338290",
    address: "742 Evergreen Terrace",
    city: "Springfield",
    state: "IL",
    country: "USA",
  },
  {
    id: "prof_inspector_001",
    userId: "usr_inspector_001",
    firstName: "David",
    lastName: "Vance",
    fullName: "David Vance (Certified Master Tech)",
    phone: "+1-555-881-2299",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    idType: "ASE_CERTIFICATION",
    idNumber: "ASE-MASTER-99120",
    address: "88 Precision Diagnostic Hub",
    city: "Chicago",
    state: "IL",
    country: "USA",
  },
];

const initialOrganizations = [
  {
    id: "org_001",
    name: "Apex Motor Holdings LLC",
    slug: "apex-motors",
    legalName: "Apex Motor Holdings LLC",
    licenseNumber: "DL-CA-992019",
    type: "FRANCHISE_DEALER",
    status: "ACTIVE",
    phone: "+1-555-382-9901",
    email: "contact@apexmotors.com",
    address: "450 Dealership Plaza, Los Angeles, CA",
    website: "https://apexmotors.example.com",
    verifiedAt: new Date("2025-01-05"),
  },
];

const initialMemberships = [
  {
    id: "mem_001",
    organizationId: "org_001",
    userId: "usr_seller_001",
    role: "ORGANIZATION_ADMIN",
    status: "ACTIVE",
    createdAt: new Date("2025-01-05"),
  },
];

// Rich Vehicle Dataset covering all major categories
const initialVehicles = [
  {
    id: "veh_001",
    vin: "WBA33AY08PFP10294",
    make: "BMW",
    model: "M3 Competition xDrive",
    year: 2023,
    trim: "Competition",
    bodyStyle: "SEDAN",
    fuelType: "GASOLINE",
    transmission: "AUTOMATIC",
    driveTrain: "AWD",
    engineSize: "3.0L Twin-Turbo Inline-6",
    horsepower: 503,
    exteriorColor: "Isle of Man Green",
    interiorColor: "Kyalami Orange Merino Leather",
    mileage: 8450,
    mileageUnit: "MILES",
    condition: "EXCELLENT",
    category: "CARS",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Carbon Fiber Roof", "M Carbon Bucket Seats", "Executive Package", "Harman Kardon", "Laserlights"],
    createdAt: new Date("2025-01-15"),
    updatedAt: new Date("2025-01-15"),
  },
  {
    id: "veh_002",
    vin: "WP0AB2A99MS128910",
    make: "Porsche",
    model: "911 Carrera S",
    year: 2022,
    trim: "Carrera S",
    bodyStyle: "COUPE",
    fuelType: "GASOLINE",
    transmission: "PDK_AUTOMATIC",
    driveTrain: "RWD",
    engineSize: "3.0L Twin-Turbo Flat-6",
    horsepower: 443,
    exteriorColor: "Chalk",
    interiorColor: "Black / Bordeaux Red",
    mileage: 11200,
    mileageUnit: "MILES",
    condition: "PRISTINE",
    category: "LUXURY",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Sport Chrono Package", "Sport Exhaust", "PASM Sport Suspension", "Bose Surround Sound"],
    createdAt: new Date("2025-01-18"),
    updatedAt: new Date("2025-01-18"),
  },
  {
    id: "veh_003",
    vin: "1FTFW1ED8NFA99210",
    make: "Ford",
    model: "F-150 Lightning Lariat",
    year: 2023,
    trim: "Lariat Extended Range",
    bodyStyle: "PICKUP_TRUCK",
    fuelType: "ELECTRIC",
    transmission: "AUTOMATIC",
    driveTrain: "AWD",
    engineSize: "Dual Electric Motors (131 kWh)",
    horsepower: 580,
    exteriorColor: "Antimatter Blue Metallic",
    interiorColor: "Space White / Dark Slate",
    mileage: 14800,
    mileageUnit: "MILES",
    condition: "EXCELLENT",
    category: "ELECTRIC",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Pro Power Onboard 9.6kW", "BlueCruise Hands-Free", "Twin Panel Moonroof", "Max Trailer Tow"],
    createdAt: new Date("2025-01-20"),
    updatedAt: new Date("2025-01-20"),
  },
  {
    id: "veh_004",
    vin: "JTMAB3FV9ND882910",
    make: "Toyota",
    model: "Land Cruiser 300 VXR",
    year: 2023,
    trim: "VXR Twin Turbo",
    bodyStyle: "SUV",
    fuelType: "GASOLINE",
    transmission: "10_SPEED_AUTOMATIC",
    driveTrain: "4WD",
    engineSize: "3.5L Twin-Turbo V6",
    horsepower: 409,
    exteriorColor: "Precious White Pearl",
    interiorColor: "Neutral Beige Premium Leather",
    mileage: 6200,
    mileageUnit: "MILES",
    condition: "PRISTINE",
    category: "SUVS",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Multi-Terrain Select", "JBL 14-Speaker Audio", "Rear Seat Entertainment", "Crawl Control"],
    createdAt: new Date("2025-01-22"),
    updatedAt: new Date("2025-01-22"),
  },
  {
    id: "veh_005",
    vin: "WD3PE7CC7PN198234",
    make: "Mercedes-Benz",
    model: "Sprinter 2500 Cargo",
    year: 2023,
    trim: "High Roof 170 AWD",
    bodyStyle: "VAN",
    fuelType: "DIESEL",
    transmission: "AUTOMATIC",
    driveTrain: "AWD",
    engineSize: "2.0L 4-Cylinder Turbo Diesel",
    horsepower: 211,
    exteriorColor: "Arctic White",
    interiorColor: "Caluma Black Fabric",
    mileage: 18400,
    mileageUnit: "MILES",
    condition: "EXCELLENT",
    category: "VANS",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["MBUX 10.25 Touchscreen", "360 Camera", "Active Brake Assist", "High Roof Cargo Lashing"],
    createdAt: new Date("2025-01-25"),
    updatedAt: new Date("2025-01-25"),
  },
  {
    id: "veh_006",
    vin: "1FDX4G6L0PK992811",
    make: "Freightliner",
    model: "Cascadia 126 Heavy Duty",
    year: 2022,
    trim: "Sleeper Cab 72-Inch",
    bodyStyle: "HEAVY_DUTY_TRUCK",
    fuelType: "DIESEL",
    transmission: "DETROIT_DT12_AUTOMATED",
    driveTrain: "6X4",
    engineSize: "Detroit DD15 14.8L Turbo Diesel",
    horsepower: 505,
    exteriorColor: "Viper Red",
    interiorColor: "Fleet Executive Gray",
    mileage: 142000,
    mileageUnit: "MILES",
    condition: "VERY_GOOD",
    category: "HEAVY_DUTY",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Detroit Assurance 5.0 Safety Suite", "ParkSmart Auxiliary HVAC", "Double Bunk Sleeper"],
    createdAt: new Date("2025-01-28"),
    updatedAt: new Date("2025-01-28"),
  },
  {
    id: "veh_007",
    vin: "CAT0320DCJ9823101",
    make: "Caterpillar",
    model: "320 GC Hydraulic Excavator",
    year: 2022,
    trim: "Heavy Earthmoving Edition",
    bodyStyle: "CONSTRUCTION_EQUIPMENT",
    fuelType: "DIESEL",
    transmission: "HYDROSTATIC",
    driveTrain: "TRACKED",
    engineSize: "Cat C4.4 ACERT 146 hp",
    horsepower: 146,
    exteriorColor: "Caterpillar Highway Yellow",
    interiorColor: "Pressurized ROPS Operator Cab",
    mileage: 1850,
    mileageUnit: "HOURS",
    condition: "EXCELLENT",
    category: "CONSTRUCTION",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Product Link Telematics", "Keyless Push-to-Start", "ISO Certified ROPS Cab", "Heavy Duty Boom"],
    createdAt: new Date("2025-02-01"),
    updatedAt: new Date("2025-02-01"),
  },
  {
    id: "veh_008",
    vin: "JYARN39E2NA009182",
    make: "Yamaha",
    model: "YZF-R1M Superbike",
    year: 2023,
    trim: "Carbon Edition",
    bodyStyle: "MOTORCYCLE",
    fuelType: "GASOLINE",
    transmission: "6_SPEED_QUICKSHIFTER",
    driveTrain: "CHAIN",
    engineSize: "998cc Crossplane Inline-4",
    horsepower: 200,
    exteriorColor: "Silver Blu Carbon",
    interiorColor: "Alcantara Track Seat",
    mileage: 1950,
    mileageUnit: "MILES",
    condition: "PRISTINE",
    category: "MOTORCYCLES",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    status: "ACTIVE",
    registrationCountry: "USA",
    registrationState: "CA",
    features: ["Öhlins Electronic Racing Suspension", "Carbon Fiber Fairings", "CCU Data Logging with GPS"],
    createdAt: new Date("2025-02-03"),
    updatedAt: new Date("2025-02-03"),
  },
];

const initialListings = [
  {
    id: "lst_001",
    vehicleId: "veh_001",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2023 BMW M3 Competition xDrive (Isle of Man Green)",
    description: "Verified pristine condition. M Carbon Bucket Seats, carbon fiber roof, Executive Package, certified 150-point diagnostic inspection completed. Escrow protected.",
    price: 84500,
    currency: "USD",
    featureTier: "PREMIUM",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-16"),
    createdAt: new Date("2025-01-16"),
    updatedAt: new Date("2025-01-16"),
  },
  {
    id: "lst_002",
    vehicleId: "veh_002",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2022 Porsche 911 Carrera S (Chalk / Sport Chrono)",
    description: "One owner, clean title, immaculate maintenance history. Includes Sport Chrono, Sport Exhaust, and Bose sound. Certified inspection dossier available.",
    price: 128900,
    currency: "USD",
    featureTier: "FEATURED",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-19"),
    createdAt: new Date("2025-01-19"),
    updatedAt: new Date("2025-01-19"),
  },
  {
    id: "lst_003",
    vehicleId: "veh_003",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2023 Ford F-150 Lightning Lariat Extended Range EV",
    description: "All-electric pickup with 320 miles range, Pro Power Onboard 9.6kW generator, BlueCruise hands-free driving, max trailer tow. Battery health score 98%.",
    price: 64900,
    currency: "USD",
    featureTier: "STANDARD",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-21"),
    createdAt: new Date("2025-01-21"),
    updatedAt: new Date("2025-01-21"),
  },
  {
    id: "lst_004",
    vehicleId: "veh_004",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2023 Toyota Land Cruiser 300 VXR Twin Turbo 4WD",
    description: "Flagship 7-seater luxury off-roader with V6 twin-turbo powertrain, rear entertainment screens, Multi-Terrain Select, and full certified inspection report.",
    price: 92000,
    currency: "USD",
    featureTier: "PREMIUM",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-23"),
    createdAt: new Date("2025-01-23"),
    updatedAt: new Date("2025-01-23"),
  },
  {
    id: "lst_005",
    vehicleId: "veh_005",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2023 Mercedes-Benz Sprinter 2500 Cargo High Roof AWD",
    description: "Commercial logistics van with factory AWD system, MBUX 10.25 navigation, 360-degree camera, and heavy-duty cargo flooring. Fully verified and road-ready.",
    price: 54000,
    currency: "USD",
    featureTier: "STANDARD",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-26"),
    createdAt: new Date("2025-01-26"),
    updatedAt: new Date("2025-01-26"),
  },
  {
    id: "lst_006",
    vehicleId: "veh_006",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2022 Freightliner Cascadia 126 Sleeper 72-Inch Heavy Duty",
    description: "Detroit DD15 505HP engine, DT12 transmission, Detroit Assurance safety suite, auxiliary HVAC. Full commercial telemetry and service records verified.",
    price: 88500,
    currency: "USD",
    featureTier: "FEATURED",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-01-29"),
    createdAt: new Date("2025-01-29"),
    updatedAt: new Date("2025-01-29"),
  },
  {
    id: "lst_007",
    vehicleId: "veh_007",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2022 Caterpillar 320 GC Hydraulic Excavator",
    description: "Commercial heavy excavation unit with 1,850 verified operating hours. Pressurized ROPS cab, Cat C4.4 ACERT engine, Product Link telematics. Inspected by heavy machinery tech.",
    price: 135000,
    currency: "USD",
    featureTier: "PREMIUM",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-02-02"),
    createdAt: new Date("2025-02-02"),
    updatedAt: new Date("2025-02-02"),
  },
  {
    id: "lst_008",
    vehicleId: "veh_008",
    sellerUserId: "usr_seller_001",
    organizationId: "org_001",
    title: "2023 Yamaha YZF-R1M Carbon Track Superbike",
    description: "Limited production carbon superbike with Öhlins Electronic Racing Suspension and GPS telemetry. Pristine collector condition, certified inspection Grade A.",
    price: 24500,
    currency: "USD",
    featureTier: "STANDARD",
    listingStatus: "PUBLISHED",
    publishedAt: new Date("2025-02-04"),
    createdAt: new Date("2025-02-04"),
    updatedAt: new Date("2025-02-04"),
  },
];

const initialMedia = [
  {
    id: "med_001",
    listingId: "lst_001",
    vehicleId: "veh_001",
    url: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_002",
    listingId: "lst_002",
    vehicleId: "veh_002",
    url: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_003",
    listingId: "lst_003",
    vehicleId: "veh_003",
    url: "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_004",
    listingId: "lst_004",
    vehicleId: "veh_004",
    url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_005",
    listingId: "lst_005",
    vehicleId: "veh_005",
    url: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_006",
    listingId: "lst_006",
    vehicleId: "veh_006",
    url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_007",
    listingId: "lst_007",
    vehicleId: "veh_007",
    url: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
  {
    id: "med_008",
    listingId: "lst_008",
    vehicleId: "veh_008",
    url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=1200&auto=format&fit=crop&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=400&auto=format&fit=crop&q=80",
    mediaType: "IMAGE",
    assetClassification: "EXTERIOR_FRONT",
    displayOrder: 1,
    isPrimary: true,
  },
];

const initialReports = [
  {
    id: "rep_001",
    sessionId: "ses_001",
    listingId: "lst_001",
    vehicleId: "veh_001",
    inspectorUserId: "usr_inspector_001",
    score: 96,
    grade: "GRADE_A",
    summary: "Vehicle is in outstanding showroom condition. Paint depth measurements uniform across all panels. No structural or mechanical flaws found.",
    reportUrl: "https://documents.autotrust.example/reports/rep_001.pdf",
    certifiedAt: new Date("2025-01-16"),
  },
  {
    id: "rep_002",
    sessionId: "ses_002",
    listingId: "lst_002",
    vehicleId: "veh_002",
    inspectorUserId: "usr_inspector_001",
    score: 94,
    grade: "GRADE_A",
    summary: "Engine compression and PDK transmission shifts within factory tolerances. Brake pads at 85% remaining life. Clean ECU fault log.",
    reportUrl: "https://documents.autotrust.example/reports/rep_002.pdf",
    certifiedAt: new Date("2025-01-19"),
  },
];

const initialSessions = [
  {
    id: "ses_001",
    assignmentId: "asg_001",
    vehicleId: "veh_001",
    inspectorUserId: "usr_inspector_001",
    templateId: "tpl_001",
    sessionStatus: "COMPLETED",
    startedAt: new Date("2025-01-16T09:00:00Z"),
    completedAt: new Date("2025-01-16T11:30:00Z"),
    overallScore: 96,
    reportGrade: "96/100 (Grade A)",
    notes: "150-point diagnostic certified.",
    createdAt: new Date("2025-01-16"),
  },
];

const initialOffers = [
  {
    id: "off_001",
    listingId: "lst_001",
    buyerUserId: "usr_buyer_001",
    amount: 81000,
    currency: "USD",
    status: "COUNTERED",
    counterAmount: 83000,
    notes: "Offer submitted with verified escrow readiness.",
    expiresAt: new Date("2025-03-01"),
    createdAt: new Date("2025-02-10"),
    updatedAt: new Date("2025-02-11"),
  },
];

const initialTransactions = [
  {
    id: "txn_001",
    transactionReference: "TXN-88192-K9",
    listingId: "lst_001",
    buyerUserId: "usr_buyer_001",
    sellerUserId: "usr_seller_001",
    agreedPrice: 83000,
    currency: "USD",
    transactionStatus: "PAYMENT_ESCROWED",
    completionDate: null,
    createdAt: new Date("2025-02-11"),
    updatedAt: new Date("2025-02-12"),
  },
];

const initialPayments = [
  {
    id: "pay_001",
    transactionId: "txn_001",
    totalAmount: 83000,
    paidAmount: 83000,
    remainingAmount: 0,
    escrowFee: 2490,
    status: "ESCROW_HELD",
    escrowReleasedAt: null,
  },
];

const initialMilestones = [
  {
    id: "mls_001",
    transactionId: "txn_001",
    milestoneType: "OFFER_AGREEMENT",
    status: "COMPLETED",
    completedAt: new Date("2025-02-11"),
    sequenceOrder: 1,
  },
  {
    id: "mls_002",
    transactionId: "txn_001",
    milestoneType: "ESCROW_PAYMENT",
    status: "COMPLETED",
    completedAt: new Date("2025-02-12"),
    sequenceOrder: 2,
  },
  {
    id: "mls_003",
    transactionId: "txn_001",
    milestoneType: "INSPECTION_AND_VERIFICATION",
    status: "COMPLETED",
    completedAt: new Date("2025-02-12"),
    sequenceOrder: 3,
  },
  {
    id: "mls_004",
    transactionId: "txn_001",
    milestoneType: "TITLE_AND_DOCUMENT_TRANSFER",
    status: "IN_PROGRESS",
    completedAt: null,
    sequenceOrder: 4,
  },
  {
    id: "mls_005",
    transactionId: "txn_001",
    milestoneType: "DELIVERY_AND_INSPECTION_WINDOW",
    status: "PENDING",
    completedAt: null,
    sequenceOrder: 5,
  },
  {
    id: "mls_006",
    transactionId: "txn_001",
    milestoneType: "SETTLEMENT_AND_RELEASE",
    status: "PENDING",
    completedAt: null,
    sequenceOrder: 6,
  },
];

const initialConversations = [
  {
    id: "conv_001",
    listingId: "lst_001",
    transactionId: "txn_001",
    channelType: "BUYER_TO_PLATFORM",
    status: "ACTIVE",
    createdAt: new Date("2025-02-11"),
    updatedAt: new Date("2025-02-12"),
  },
];

const initialMessages = [
  {
    id: "msg_001",
    conversationId: "conv_001",
    senderUserId: "usr_buyer_001",
    recipientUserId: "usr_admin_001",
    content: "Hello AutoTrust Platform Support, I have submitted the escrow wire transfer for the 2023 BMW M3. Could you verify receipt and confirm the title transfer status?",
    originalContent: "Hello AutoTrust Platform Support, I have submitted the escrow wire transfer for the 2023 BMW M3. Could you verify receipt and confirm the title transfer status?",
    messageType: "STANDARD",
    isModerated: false,
    isFlagged: false,
    createdAt: new Date("2025-02-12T10:00:00Z"),
  },
  {
    id: "msg_002",
    conversationId: "conv_001",
    senderUserId: "usr_admin_001",
    recipientUserId: "usr_buyer_001",
    content: "Welcome Alex. We have confirmed the $83,000 USD escrow custody deposit. Our compliance officer is currently preparing the digital title affidavit and coordinating with the consignor.",
    originalContent: "Welcome Alex. We have confirmed the $83,000 USD escrow custody deposit. Our compliance officer is currently preparing the digital title affidavit and coordinating with the consignor.",
    messageType: "STANDARD",
    isModerated: false,
    isFlagged: false,
    createdAt: new Date("2025-02-12T10:05:00Z"),
  },
];

const initialModerationLogs = [
  {
    id: "mod_001",
    messageId: "msg_blocked_01",
    originalContent: "Call my cell 555-019-2819 to bypass platform fees",
    redactedContent: "[CONTACT DETAIL REDACTED BY INTERMEDIARY SECURITY ENGINE]",
    violationType: "DIRECT_CONTACT_ATTEMPT",
    actionTaken: "AUTO_REDACTED_AND_FLAGGED",
    flaggedKeywords: ["call", "cell", "bypass"],
    createdAt: new Date("2025-02-12T08:00:00Z"),
  },
];

const initialAuditLogs = [
  {
    id: "aud_001",
    actorUserId: "usr_admin_001",
    action: "LISTING_APPROVED",
    resourceType: "VehicleListing",
    resourceId: "lst_001",
    ipAddress: "127.0.0.1",
    userAgent: "Mozilla/5.0",
    newValueJson: { status: "PUBLISHED" },
    createdAt: new Date("2025-01-16"),
  },
  {
    id: "aud_002",
    actorUserId: "usr_admin_001",
    action: "ESCROW_PAYMENT_CONFIRMED",
    resourceType: "TransactionPayment",
    resourceId: "pay_001",
    ipAddress: "127.0.0.1",
    userAgent: "Mozilla/5.0",
    newValueJson: { status: "ESCROW_HELD", amount: 83000 },
    createdAt: new Date("2025-02-12"),
  },
];

// Helper to match filter criteria
function matchFilter(item: any, filterObj: any): boolean {
  if (!filterObj || typeof filterObj !== "object") return true;

  for (const [key, rawFilterValue] of Object.entries(filterObj)) {
    if (rawFilterValue === undefined) continue;

    const filterValue = rawFilterValue as any;
    const itemValue = item[key];

    if (filterValue && typeof filterValue === "object" && !Array.isArray(filterValue) && !(filterValue instanceof Date)) {
      if ("equals" in filterValue) {
        if (filterValue.mode === "insensitive" && typeof itemValue === "string" && typeof filterValue.equals === "string") {
          if (itemValue.toLowerCase() !== filterValue.equals.toLowerCase()) return false;
        } else if (itemValue !== filterValue.equals) {
          return false;
        }
      }
      if ("in" in filterValue && Array.isArray(filterValue.in)) {
        if (!filterValue.in.includes(itemValue)) return false;
      }
      if ("notIn" in filterValue && Array.isArray(filterValue.notIn)) {
        if (filterValue.notIn.includes(itemValue)) return false;
      }
      if ("gte" in filterValue) {
        if (typeof itemValue === "number" && itemValue < filterValue.gte) return false;
      }
      if ("lte" in filterValue) {
        if (typeof itemValue === "number" && itemValue > filterValue.lte) return false;
      }
      if ("gt" in filterValue) {
        if (typeof itemValue === "number" && itemValue <= filterValue.gt) return false;
      }
      if ("lt" in filterValue) {
        if (typeof itemValue === "number" && itemValue >= filterValue.lt) return false;
      }
      if ("contains" in filterValue && typeof itemValue === "string") {
        const needle = String(filterValue.contains);
        if (filterValue.mode === "insensitive") {
          if (!itemValue.toLowerCase().includes(needle.toLowerCase())) return false;
        } else {
          if (!itemValue.includes(needle)) return false;
        }
      }
    } else if (Array.isArray(filterValue)) {
      if (!filterValue.includes(itemValue)) return false;
    } else if (itemValue !== filterValue) {
      return false;
    }
  }
  return true;
}

// In-memory Mock DB class
class MockDatabase {
  state: MockStoreState = {
    users: [...initialUsers],
    userProfiles: [...initialProfiles],
    userSessions: [],
    organizations: [...initialOrganizations],
    organizationMembers: [...initialMemberships],
    userRoleAssignments: [],
    orgRoleAssignments: [],
    roles: [],
    permissions: [],
    rolePermissions: [],
    vehicleMasters: [...initialVehicles],
    vehicleListings: [...initialListings],
    vehicleMedias: [...initialMedia],
    inspectionTemplates: [],
    inspectionAssignments: [],
    inspectionSessions: [...initialSessions],
    inspectionItemEvaluations: [],
    inspectionReports: [...initialReports],
    offers: [...initialOffers],
    transactions: [...initialTransactions],
    transactionPayments: [...initialPayments],
    transactionMilestones: [...initialMilestones],
    deliveryOrders: [],
    documents: [],
    disputes: [],
    conversations: [...initialConversations],
    conversationParticipants: [],
    messages: [...initialMessages],
    messageModerations: [...initialModerationLogs],
    auditLogs: [...initialAuditLogs],
    businessEvents: [],
    securityEvents: [],
    notifications: [],
    systemSettings: [],
    paymentAttempts: [],
    paymentAllocations: [],
  };

  createModelDelegate(tableName: keyof MockStoreState, relations: Record<string, (item: any) => any> = {}) {
    return {
      findMany: async (args: any = {}) => {
        let items = this.state[tableName] || [];

        // Apply where filter
        if (args.where) {
          items = items.filter((item) => {
            for (const [k, v] of Object.entries(args.where)) {
              if (v === undefined) continue;

              // Nested relation filter (e.g. vehicle: { make: ... })
              if (relations[k]) {
                const rel = relations[k](item);
                if (!rel) return false;
                if (!matchFilter(rel, v)) return false;
                continue;
              }

              if (!matchFilter({ [k]: item[k] }, { [k]: v })) return false;
            }
            return true;
          });
        }

        // Apply orderBy
        if (args.orderBy) {
          const orders = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy];
          items = [...items].sort((a, b) => {
            for (const order of orders) {
              for (const [key, dir] of Object.entries(order)) {
                const aVal = a[key];
                const bVal = b[key];
                if (aVal === bVal) continue;
                const multiplier = dir === "desc" ? -1 : 1;
                if (aVal > bVal) return 1 * multiplier;
                if (aVal < bVal) return -1 * multiplier;
              }
            }
            return 0;
          });
        }

        // Apply pagination
        const skip = args.skip || 0;
        const take = args.take !== undefined ? args.take : items.length;
        items = items.slice(skip, skip + take);

        // Apply select / include
        return items.map((item) => this.attachRelations(item, tableName, args.include, args.select));
      },

      findUnique: async (args: any = {}) => {
        const items = this.state[tableName] || [];
        const match = items.find((item) => {
          if (!args.where) return false;
          for (const [k, v] of Object.entries(args.where)) {
            if (item[k] !== v) return false;
          }
          return true;
        });
        if (!match) return null;
        return this.attachRelations(match, tableName, args.include, args.select);
      },

      findFirst: async (args: any = {}) => {
        const res = await this.createModelDelegate(tableName, relations).findMany({
          ...args,
          take: 1,
        });
        return res[0] || null;
      },

      create: async (args: any = {}) => {
        const data = { ...args.data };
        const nestedProfile = data.profile;
        if (tableName === "users" && nestedProfile) {
          delete data.profile;
        }

        const newItem = {
          id: data.id || `${tableName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        (this.state[tableName] as any[]).push(newItem);

        if (tableName === "users" && nestedProfile?.create) {
          const p = nestedProfile.create;
          const profileItem = {
            id: p.id || `prof_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            userId: newItem.id,
            firstName: p.firstName || "",
            lastName: p.lastName || "",
            fullName: `${p.firstName || ""} ${p.lastName || ""}`.trim(),
            phoneNumber: p.phoneNumber || p.phone || null,
            phone: p.phoneNumber || p.phone || null,
            createdAt: new Date(),
            updatedAt: new Date(),
            ...p,
          };
          this.state.userProfiles.push(profileItem);
        }

        return this.attachRelations(newItem, tableName, args.include, args.select);
      },

      createMany: async (args: any = {}) => {
        const created = (args.data || []).map((d: any) => ({
          id: d.id || `${tableName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...d,
        }));
        (this.state[tableName] as any[]).push(...created);
        return { count: created.length };
      },

      update: async (args: any = {}) => {
        const items = this.state[tableName] as any[];
        const idx = items.findIndex((item) => {
          if (!args.where) return false;
          for (const [k, v] of Object.entries(args.where)) {
            if (item[k] !== v) return false;
          }
          return true;
        });

        if (idx === -1) {
          throw new Error(`Record to update not found in ${String(tableName)}`);
        }

        items[idx] = {
          ...items[idx],
          ...args.data,
          updatedAt: new Date(),
        };

        return this.attachRelations(items[idx], tableName, args.include, args.select);
      },

      updateMany: async (args: any = {}) => {
        const items = this.state[tableName] as any[];
        let count = 0;
        for (let i = 0; i < items.length; i++) {
          if (matchFilter(items[i], args.where)) {
            items[i] = { ...items[i], ...args.data, updatedAt: new Date() };
            count++;
          }
        }
        return { count };
      },

      upsert: async (args: any = {}) => {
        const existing = await this.createModelDelegate(tableName, relations).findUnique({ where: args.where });
        if (existing) {
          return this.createModelDelegate(tableName, relations).update({
            where: args.where,
            data: args.update,
            include: args.include,
            select: args.select,
          });
        } else {
          return this.createModelDelegate(tableName, relations).create({
            data: { ...args.where, ...args.create },
            include: args.include,
            select: args.select,
          });
        }
      },

      delete: async (args: any = {}) => {
        const items = this.state[tableName] as any[];
        const idx = items.findIndex((item) => matchFilter(item, args.where));
        if (idx === -1) throw new Error("Record to delete not found");
        const [deleted] = items.splice(idx, 1);
        return deleted;
      },

      deleteMany: async (args: any = {}) => {
        const initialLen = this.state[tableName].length;
        this.state[tableName] = this.state[tableName].filter((item) => !matchFilter(item, args.where));
        return { count: initialLen - this.state[tableName].length };
      },

      count: async (args: any = {}) => {
        const items = await this.createModelDelegate(tableName, relations).findMany({
          where: args.where,
        });
        return items.length;
      },
    };
  }

  attachRelations(item: any, tableName: keyof MockStoreState, include?: any, select?: any): any {
    if (!item) return null;
    const cloned = { ...item };

    // Relations for vehicleListing
    if (tableName === "vehicleListings") {
      cloned.vehicle = this.state.vehicleMasters.find((v) => v.id === cloned.vehicleId) || null;
      cloned.media = this.state.vehicleMedias.filter((m) => m.listingId === cloned.id);
      cloned.inspectionReport = this.state.inspectionReports.find((r) => r.listingId === cloned.id) || null;
      cloned.sellerUser = this.state.users.find((u) => u.id === cloned.sellerUserId) || null;
      cloned.organization = this.state.organizations.find((o) => o.id === cloned.organizationId) || null;
    }

    // Relations for vehicleMaster
    if (tableName === "vehicleMasters") {
      cloned.listing = this.state.vehicleListings.find((l) => l.vehicleId === cloned.id) || null;
      cloned.media = this.state.vehicleMedias.filter((m) => m.vehicleId === cloned.id);
      cloned.inspectionSessions = this.state.inspectionSessions.filter((s) => s.vehicleId === cloned.id);
    }

    // Relations for user
    if (tableName === "users") {
      cloned.profile = this.state.userProfiles.find((p) => p.userId === cloned.id) || null;
      cloned.memberships = this.state.organizationMembers.filter((m) => m.userId === cloned.id).map((m) => ({
        ...m,
        organization: this.state.organizations.find((o) => o.id === m.organizationId),
      }));
    }

    // Relations for offer
    if (tableName === "offers") {
      cloned.listing = this.attachRelations(
        this.state.vehicleListings.find((l) => l.id === cloned.listingId),
        "vehicleListings"
      );
      cloned.buyerUser = this.attachRelations(
        this.state.users.find((u) => u.id === cloned.buyerUserId),
        "users"
      );
    }

    // Relations for transaction
    if (tableName === "transactions") {
      cloned.listing = this.attachRelations(
        this.state.vehicleListings.find((l) => l.id === cloned.listingId),
        "vehicleListings"
      );
      cloned.buyerUser = this.attachRelations(
        this.state.users.find((u) => u.id === cloned.buyerUserId),
        "users"
      );
      cloned.sellerUser = this.attachRelations(
        this.state.users.find((u) => u.id === cloned.sellerUserId),
        "users"
      );
      cloned.payment = this.state.transactionPayments.find((p) => p.transactionId === cloned.id) || null;
      cloned.milestones = this.state.transactionMilestones
        .filter((m) => m.transactionId === cloned.id)
        .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
    }

    // Relations for conversation
    if (tableName === "conversations") {
      cloned.listing = this.attachRelations(
        this.state.vehicleListings.find((l) => l.id === cloned.listingId),
        "vehicleListings"
      );
      cloned.messages = this.state.messages.filter((m) => m.conversationId === cloned.id);
    }

    // Relations for message
    if (tableName === "messages") {
      cloned.senderUser = this.attachRelations(
        this.state.users.find((u) => u.id === cloned.senderUserId),
        "users"
      );
    }

    // Relations for inspectionSession
    if (tableName === "inspectionSessions") {
      cloned.vehicle = this.state.vehicleMasters.find((v) => v.id === cloned.vehicleId) || null;
      cloned.inspectorUser = this.attachRelations(
        this.state.users.find((u) => u.id === cloned.inspectorUserId),
        "users"
      );
      cloned.report = this.state.inspectionReports.find((r) => r.sessionId === cloned.id) || null;
    }

    // Apply explicit select filtering if requested
    if (select && typeof select === "object") {
      const selectedObj: any = {};
      for (const [key, isIncluded] of Object.entries(select)) {
        if (isIncluded) {
          selectedObj[key] = cloned[key];
        }
      }
      return selectedObj;
    }

    return cloned;
  }
}

export const mockDb = new MockDatabase();

export function createMockPrismaClient() {
  const getVehicleRelation = (item: any) => mockDb.state.vehicleMasters.find((v) => v.id === item.vehicleId);

  return {
    user: mockDb.createModelDelegate("users"),
    userProfile: mockDb.createModelDelegate("userProfiles"),
    userSession: mockDb.createModelDelegate("userSessions"),
    organization: mockDb.createModelDelegate("organizations"),
    organizationMember: mockDb.createModelDelegate("organizationMembers"),
    userRoleAssignment: mockDb.createModelDelegate("userRoleAssignments"),
    orgRoleAssignment: mockDb.createModelDelegate("orgRoleAssignments"),
    role: mockDb.createModelDelegate("roles"),
    permission: mockDb.createModelDelegate("permissions"),
    rolePermission: mockDb.createModelDelegate("rolePermissions"),

    vehicleMaster: mockDb.createModelDelegate("vehicleMasters"),
    vehicleListing: mockDb.createModelDelegate("vehicleListings", { vehicle: getVehicleRelation }),
    vehicleMedia: mockDb.createModelDelegate("vehicleMedias"),

    inspectionTemplate: mockDb.createModelDelegate("inspectionTemplates"),
    inspectionAssignment: mockDb.createModelDelegate("inspectionAssignments"),
    inspectionSession: mockDb.createModelDelegate("inspectionSessions"),
    inspectionItemEvaluation: mockDb.createModelDelegate("inspectionItemEvaluations"),
    inspectionReport: mockDb.createModelDelegate("inspectionReports"),

    offer: mockDb.createModelDelegate("offers"),
    transaction: mockDb.createModelDelegate("transactions"),
    transactionPayment: mockDb.createModelDelegate("transactionPayments"),
    payment: mockDb.createModelDelegate("transactionPayments"),
    paymentAllocation: mockDb.createModelDelegate("paymentAllocations"),
    transactionMilestone: mockDb.createModelDelegate("transactionMilestones"),
    deliveryOrder: mockDb.createModelDelegate("deliveryOrders"),
    document: mockDb.createModelDelegate("documents"),
    dispute: mockDb.createModelDelegate("disputes"),

    conversation: mockDb.createModelDelegate("conversations"),
    conversationParticipant: mockDb.createModelDelegate("conversationParticipants"),
    message: mockDb.createModelDelegate("messages"),
    messageModeration: mockDb.createModelDelegate("messageModerations"),

    auditLog: mockDb.createModelDelegate("auditLogs"),
    businessEvent: mockDb.createModelDelegate("businessEvents"),
    securityEvent: mockDb.createModelDelegate("securityEvents"),
    notification: mockDb.createModelDelegate("notifications"),
    systemSetting: mockDb.createModelDelegate("systemSettings"),
    paymentAttempt: mockDb.createModelDelegate("paymentAttempts"),

    $transaction: async <T = any>(fnOrArray: ((tx: any) => Promise<T>) | any[]): Promise<any> => {
      if (typeof fnOrArray === "function") {
        return await fnOrArray(createMockPrismaClient());
      }
      if (Array.isArray(fnOrArray)) {
        return await Promise.all(fnOrArray);
      }
      return null;
    },
  };
}
