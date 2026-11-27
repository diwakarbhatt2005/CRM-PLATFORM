import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const DAY = 86_400_000;
const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * DAY);
const daysAhead = (n: number) => new Date(now.getTime() + n * DAY);

async function main() {
  console.log("→ Clearing existing data…");
  await db.task.deleteMany();
  await db.activity.deleteMany();
  await db.deal.deleteMany();
  await db.contact.deleteMany();
  await db.lead.deleteMany();
  await db.account.deleteMany();
  await db.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const [admin, manager, sales] = await Promise.all([
    db.user.create({
      data: {
        email: "admin@tcgdigital.com",
        name: "Ananya Menon",
        passwordHash,
        role: "ADMIN",
        title: "VP, Sales Operations",
      },
    }),
    db.user.create({
      data: {
        email: "manager@tcgdigital.com",
        name: "Rohan Kapoor",
        passwordHash,
        role: "MANAGER",
        title: "Regional Sales Manager",
      },
    }),
    db.user.create({
      data: {
        email: "sales@tcgdigital.com",
        name: "Kavya Iyer",
        passwordHash,
        role: "SALESPERSON",
        title: "Enterprise Account Executive",
      },
    }),
  ]);

  console.log("→ Seeding accounts & contacts…");

  type AccountSeed = {
    name: string;
    industry: string;
    website: string;
    location: string;
    ownerId: string;
    contacts: {
      name: string;
      title: string;
      email: string;
      phone: string;
      dealRole: "DECISION_MAKER" | "TECHNICAL_EVALUATOR" | "INFLUENCER" | "PROCUREMENT" | "CHAMPION";
      isPrimary?: boolean;
    }[];
  };

  const accountSeeds: AccountSeed[] = [
    {
      name: "ABC Airlines",
      industry: "Aviation",
      website: "abclines.com",
      location: "Mumbai, India",
      ownerId: sales.id,
      contacts: [
        { name: "Priya Sharma", title: "Chief Digital Officer", email: "priya.sharma@abclines.com", phone: "+91 98200 11221", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Arjun Rao", title: "Head of IT Architecture", email: "arjun.rao@abclines.com", phone: "+91 98200 33445", dealRole: "TECHNICAL_EVALUATOR" },
        { name: "Meera Nair", title: "VP Procurement", email: "meera.nair@abclines.com", phone: "+91 98200 55667", dealRole: "PROCUREMENT" },
      ],
    },
    {
      name: "Meridian Airport Holdings",
      industry: "Aviation",
      website: "meridianairports.com",
      location: "Bengaluru, India",
      ownerId: manager.id,
      contacts: [
        { name: "Vikram Sethi", title: "COO", email: "vikram.sethi@meridianairports.com", phone: "+91 98860 12001", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Fatima Khan", title: "Director, Passenger Experience", email: "fatima.khan@meridianairports.com", phone: "+91 98860 12002", dealRole: "INFLUENCER" },
      ],
    },
    {
      name: "XYZ Energy",
      industry: "Energy & Materials",
      website: "xyzenergy.com",
      location: "Ahmedabad, India",
      ownerId: sales.id,
      contacts: [
        { name: "Sanjay Desai", title: "Group CIO", email: "sanjay.desai@xyzenergy.com", phone: "+91 99090 22110", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Neha Gupta", title: "Head of Digital Twin", email: "neha.gupta@xyzenergy.com", phone: "+91 99090 22111", dealRole: "TECHNICAL_EVALUATOR" },
      ],
    },
    {
      name: "Bharat Refining Co.",
      industry: "Energy & Materials",
      website: "bharatrefining.com",
      location: "Jamnagar, India",
      ownerId: manager.id,
      contacts: [
        { name: "Rakesh Menon", title: "Plant Operations Director", email: "rakesh.menon@bharatrefining.com", phone: "+91 99250 44112", dealRole: "CHAMPION", isPrimary: true },
        { name: "Deepa Iyer", title: "Procurement Manager", email: "deepa.iyer@bharatrefining.com", phone: "+91 99250 44113", dealRole: "PROCUREMENT" },
      ],
    },
    {
      name: "Northwind Retail Group",
      industry: "Retail",
      website: "northwindretail.com",
      location: "Pune, India",
      ownerId: sales.id,
      contacts: [
        { name: "Aditya Kulkarni", title: "Head of Merchandising", email: "aditya.k@northwindretail.com", phone: "+91 98600 77110", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Sneha Patil", title: "Digital Marketing Lead", email: "sneha.patil@northwindretail.com", phone: "+91 98600 77111", dealRole: "INFLUENCER" },
      ],
    },
    {
      name: "Sample Pharma",
      industry: "Life Sciences",
      website: "samplepharma.com",
      location: "Hyderabad, India",
      ownerId: manager.id,
      contacts: [
        { name: "Dr. Anita Rao", title: "VP, Clinical Operations", email: "anita.rao@samplepharma.com", phone: "+91 98490 33221", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Karthik Reddy", title: "Head of Regulatory Systems", email: "karthik.reddy@samplepharma.com", phone: "+91 98490 33222", dealRole: "TECHNICAL_EVALUATOR" },
      ],
    },
    {
      name: "Helix Biologics",
      industry: "Life Sciences",
      website: "helixbiologics.com",
      location: "Bengaluru, India",
      ownerId: sales.id,
      contacts: [
        { name: "Dr. Ritu Bansal", title: "Chief Scientific Officer", email: "ritu.bansal@helixbio.com", phone: "+91 98801 55110", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Manoj Pillai", title: "Head of Data Science", email: "manoj.pillai@helixbio.com", phone: "+91 98801 55111", dealRole: "CHAMPION" },
      ],
    },
    {
      name: "Apex Sports League",
      industry: "Sports",
      website: "apexsportsleague.com",
      location: "Mumbai, India",
      ownerId: sales.id,
      contacts: [
        { name: "Rahul Bhatt", title: "Director, Fan Engagement", email: "rahul.bhatt@apexsports.com", phone: "+91 98190 66110", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Tara Singh", title: "Head of Partnerships", email: "tara.singh@apexsports.com", phone: "+91 98190 66111", dealRole: "INFLUENCER" },
      ],
    },
    {
      name: "National Sports Authority",
      industry: "Sports",
      website: "nsa.gov.in",
      location: "New Delhi, India",
      ownerId: manager.id,
      contacts: [
        { name: "Col. R. Verma", title: "Director, IT", email: "r.verma@nsa.gov.in", phone: "+91 98110 22001", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Asha Krishnan", title: "Programme Manager", email: "asha.krishnan@nsa.gov.in", phone: "+91 98110 22002", dealRole: "PROCUREMENT" },
      ],
    },
    {
      name: "Test Insurance",
      industry: "Insurance",
      website: "testinsurance.com",
      location: "Gurugram, India",
      ownerId: sales.id,
      contacts: [
        { name: "Nikhil Jain", title: "Chief Underwriting Officer", email: "nikhil.jain@testinsurance.com", phone: "+91 98991 88220", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Pooja Mehta", title: "Head of Claims Transformation", email: "pooja.mehta@testinsurance.com", phone: "+91 98991 88221", dealRole: "CHAMPION" },
      ],
    },
    {
      name: "Sterling Insurance",
      industry: "Insurance",
      website: "sterlinginsurance.com",
      location: "Kolkata, India",
      ownerId: manager.id,
      contacts: [
        { name: "Debashish Ghosh", title: "VP Technology", email: "debashish.ghosh@sterlingins.com", phone: "+91 98300 44110", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Ritika Sen", title: "Actuarial Data Lead", email: "ritika.sen@sterlingins.com", phone: "+91 98300 44111", dealRole: "TECHNICAL_EVALUATOR" },
      ],
    },
    {
      name: "Cityworks Government Services",
      industry: "Government",
      website: "cityworks.gov.in",
      location: "Bhopal, India",
      ownerId: admin.id,
      contacts: [
        { name: "Suresh Yadav", title: "Municipal Commissioner's Office", email: "suresh.yadav@cityworks.gov.in", phone: "+91 75500 11001", dealRole: "DECISION_MAKER", isPrimary: true },
        { name: "Lata Mishra", title: "e-Governance Lead", email: "lata.mishra@cityworks.gov.in", phone: "+91 75500 11002", dealRole: "TECHNICAL_EVALUATOR" },
      ],
    },
  ];

  const accounts: Record<string, { id: string; ownerId: string; contacts: Record<string, string> }> = {};

  for (const seed of accountSeeds) {
    const account = await db.account.create({
      data: {
        name: seed.name,
        industry: seed.industry,
        website: seed.website,
        location: seed.location,
        ownerId: seed.ownerId,
        createdAt: daysAgo(90 + Math.floor(Math.random() * 120)),
      },
    });
    accounts[seed.name] = { id: account.id, ownerId: seed.ownerId, contacts: {} };
    for (const contact of seed.contacts) {
      const created = await db.contact.create({
        data: { ...contact, accountId: account.id },
      });
      accounts[seed.name]!.contacts[contact.name] = created.id;
    }
  }

  console.log("→ Seeding deals…");

  type DealSeed = {
    name: string;
    account: string;
    product: string;
    stage: string;
    value: number;
    nextStep: string;
    nextStepOffset: number;
    stageEnteredOffset: number;
    lossReason?: string;
    ownerId: string;
  };

  const dealSeeds: DealSeed[] = [
    { name: "Disruption management platform", account: "ABC Airlines", product: "mcube", stage: "DISCOVERY", value: 300000, nextStep: "Demo with ops leadership", nextStepOffset: 7, stageEnteredOffset: 5, ownerId: sales.id },
    { name: "Crew rostering AI", account: "ABC Airlines", product: "Data & AI", stage: "PROPOSAL", value: 480000, nextStep: "Submit RFP response", nextStepOffset: 3, stageEnteredOffset: 19, ownerId: sales.id },
    { name: "Passenger flow analytics", account: "Meridian Airport Holdings", product: "mcube", stage: "DEMO", value: 265000, nextStep: "Technical validation workshop", nextStepOffset: -2, stageEnteredOffset: 9, ownerId: manager.id },
    { name: "Baggage IoT tracking", account: "Meridian Airport Holdings", product: "IoT", stage: "QUALIFY", value: 140000, nextStep: "Qualify budget owner", nextStepOffset: 2, stageEnteredOffset: 1, ownerId: manager.id },
    { name: "Refinery digital twin", account: "XYZ Energy", product: "LC-Max", stage: "NEGOTIATION", value: 720000, nextStep: "Legal review of MSA", nextStepOffset: 4, stageEnteredOffset: 26, ownerId: sales.id },
    { name: "Predictive maintenance pilot", account: "XYZ Energy", product: "Data & AI", stage: "DISCOVERY", value: 95000, nextStep: "Scope pilot success metrics", nextStepOffset: -5, stageEnteredOffset: 12, ownerId: sales.id },
    { name: "Process optimisation roll-out", account: "Bharat Refining Co.", product: "LC-Max", stage: "WON", value: 610000, nextStep: "Handover to delivery", nextStepOffset: 10, stageEnteredOffset: 3, ownerId: manager.id },
    { name: "Unified commerce data layer", account: "Northwind Retail Group", product: "Cloud", stage: "DEMO", value: 210000, nextStep: "PoC readout with CIO", nextStepOffset: 6, stageEnteredOffset: 25, ownerId: sales.id },
    { name: "Loyalty personalisation", account: "Northwind Retail Group", product: "mcube", stage: "LOST", value: 180000, nextStep: "Post-mortem with client", nextStepOffset: 12, stageEnteredOffset: 20, lossReason: "Lost to incumbent on price and existing integrations.", ownerId: sales.id },
    { name: "Radiation oncology planning", account: "Sample Pharma", product: "PlanQ", stage: "PROPOSAL", value: 540000, nextStep: "Clinical evidence review", nextStepOffset: 8, stageEnteredOffset: 16, ownerId: manager.id },
    { name: "ADMAlytics trial analytics", account: "Helix Biologics", product: "ADMAlytics", stage: "NEGOTIATION", value: 395000, nextStep: "Final pricing approval", nextStepOffset: 1, stageEnteredOffset: 30, ownerId: sales.id },
    { name: "Fan engagement app rebuild", account: "Apex Sports League", product: "App Development", stage: "DEMO", value: 155000, nextStep: "Design sprint kickoff", nextStepOffset: 5, stageEnteredOffset: 8, ownerId: sales.id },
    { name: "Athlete performance data platform", account: "National Sports Authority", product: "mcube", stage: "QUALIFY", value: 320000, nextStep: "Confirm tender timeline", nextStepOffset: 14, stageEnteredOffset: 4, ownerId: manager.id },
    { name: "Claims fraud detection", account: "Test Insurance", product: "mcube", stage: "PROPOSAL", value: 430000, nextStep: "Security questionnaire due", nextStepOffset: -3, stageEnteredOffset: 22, ownerId: sales.id },
    { name: "Actuarial data modernisation", account: "Sterling Insurance", product: "Data & AI", stage: "DISCOVERY", value: 275000, nextStep: "Data audit findings", nextStepOffset: 9, stageEnteredOffset: 7, ownerId: manager.id },
    { name: "Citizen services mobility", account: "Cityworks Government Services", product: "Mobility", stage: "QUALIFY", value: 190000, nextStep: "Meet procurement committee", nextStepOffset: 11, stageEnteredOffset: 2, ownerId: admin.id },
  ];

  const deals: { id: string; accountId: string; ownerId: string; name: string; stage: string }[] = [];

  for (const seed of dealSeeds) {
    const account = accounts[seed.account]!;
    const deal = await db.deal.create({
      data: {
        name: seed.name,
        accountId: account.id,
        product: seed.product,
        industry: accountSeeds.find((a) => a.name === seed.account)!.industry,
        value: seed.value,
        stage: seed.stage,
        nextStep: seed.nextStep,
        nextStepDate: daysAhead(seed.nextStepOffset),
        stageEnteredAt: daysAgo(seed.stageEnteredOffset),
        lossReason: seed.lossReason,
        ownerId: seed.ownerId,
        createdAt: daysAgo(seed.stageEnteredOffset + 20),
      },
    });
    deals.push({ id: deal.id, accountId: account.id, ownerId: seed.ownerId, name: seed.name, stage: seed.stage });
  }

  console.log("→ Seeding activities…");

  const activityBodies: Record<string, string[]> = {
    CALL: [
      "Discovery call — mapped the decision committee and budget cycle.",
      "Follow-up call on the PoC scope and success criteria.",
      "Check-in with procurement on the RFP timeline.",
      "Discussed integration requirements with the platform team.",
    ],
    MEETING: [
      "On-site workshop with business and IT stakeholders.",
      "Executive briefing with the CIO and CDO.",
      "Demo of mcube with the analytics team.",
      "Quarterly business review — renewal and upsell in scope.",
    ],
    NOTE: [
      "Competitor mentioned in the deal — differentiation on data residency.",
      "Champion is supportive but needs an internal business case.",
      "Budget likely to move to next fiscal quarter.",
      "Security review requires a completed vendor questionnaire.",
    ],
  };

  const types = ["CALL", "MEETING", "NOTE"] as const;
  let activityCount = 0;
  for (const [index, deal] of deals.entries()) {
    const count = index % 3 === 0 ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const type = types[(index + i) % types.length]!;
      const pool = activityBodies[type]!;
      await db.activity.create({
        data: {
          type,
          body: pool[(index + i) % pool.length]!,
          accountId: deal.accountId,
          dealId: deal.id,
          createdById: index % 2 === 0 ? sales.id : manager.id,
          createdAt: daysAgo(i * 3 + (index % 4)),
        },
      });
      activityCount++;
    }
  }
  // Standalone account notes to reach a richer history
  for (let i = 0; i < 6; i++) {
    const acc = Object.values(accounts)[i]!;
    await db.activity.create({
      data: {
        type: "NOTE",
        body: activityBodies.NOTE![i % 4]!,
        accountId: acc.id,
        createdById: i % 2 === 0 ? manager.id : sales.id,
        createdAt: daysAgo(8 + i),
      },
    });
    activityCount++;
  }

  console.log("→ Seeding leads…");

  const leadSources = ["Inbound", "Outbound", "Referral", "Event", "Partner", "RFP", "Website"];
  const leadSeeds = [
    { name: "Aarav Joshi", company: "Skyline Aviation Services", status: "NEW", offset: 0 },
    { name: "Naina Kapur", company: "GreenGrid Utilities", status: "NEW", offset: 0 },
    { name: "Rohit Malhotra", company: "UrbanKart Retail", status: "QUALIFIED", offset: 1 },
    { name: "Sara Thomas", company: "BioNova Labs", status: "NEW", offset: 1 },
    { name: "Imran Sheikh", company: "ProLeague Sports", status: "QUALIFIED", offset: 2 },
    { name: "Divya Rangan", company: "State Transport Dept.", status: "NEW", offset: 2 },
    { name: "Vivek Anand", company: "SafeGuard Insurance", status: "DISQUALIFIED", offset: 3 },
    { name: "Anjali Bose", company: "Coastline Logistics", status: "NEW", offset: 3 },
    { name: "Harish Nambiar", company: "Nova Petrochem", status: "QUALIFIED", offset: 4 },
    { name: "Meghna Shah", company: "Aster Health Systems", status: "NEW", offset: 4 },
  ];

  for (const [i, lead] of leadSeeds.entries()) {
    await db.lead.create({
      data: {
        name: lead.name,
        company: lead.company,
        email: `${lead.name.split(" ")[0]!.toLowerCase()}@${lead.company.split(" ")[0]!.toLowerCase().replace(/[^a-z]/g, "")}.com`,
        phone: `+91 98${(100000 + i * 137).toString().slice(0, 6)}`,
        source: leadSources[i % leadSources.length]!,
        status: lead.status,
        ownerId: i % 3 === 0 ? manager.id : sales.id,
        createdAt: daysAgo(lead.offset),
      },
    });
  }

  console.log("→ Seeding tasks…");

  const taskSeeds = [
    { title: "Send ABC Airlines the disruption demo agenda", account: "ABC Airlines", dealIndex: 0, dueOffset: -2, assigneeId: sales.id },
    { title: "Chase procurement on Meridian baggage IoT", account: "Meridian Airport Holdings", dealIndex: 3, dueOffset: -1, assigneeId: manager.id },
    { title: "Prepare XYZ legal review pack", account: "XYZ Energy", dealIndex: 4, dueOffset: 0, assigneeId: sales.id },
    { title: "Complete Test Insurance security questionnaire", account: "Test Insurance", dealIndex: 13, dueOffset: -3, assigneeId: sales.id },
    { title: "Book clinical evidence review with Sample Pharma", account: "Sample Pharma", dealIndex: 9, dueOffset: 0, assigneeId: manager.id },
    { title: "Follow up on Helix pricing approval", account: "Helix Biologics", dealIndex: 10, dueOffset: 1, assigneeId: sales.id },
    { title: "Draft Northwind PoC readout", account: "Northwind Retail Group", dealIndex: 7, dueOffset: 2, assigneeId: sales.id },
    { title: "Confirm Apex design sprint date", account: "Apex Sports League", dealIndex: 11, dueOffset: 3, assigneeId: sales.id },
    { title: "Qualify NSA tender budget owner", account: "National Sports Authority", dealIndex: 12, dueOffset: 4, assigneeId: manager.id },
    { title: "Review Sterling data audit findings", account: "Sterling Insurance", dealIndex: 14, dueOffset: 5, assigneeId: manager.id },
    { title: "Cityworks procurement committee prep", account: "Cityworks Government Services", dealIndex: 15, dueOffset: 7, assigneeId: admin.id },
    { title: "Update Bharat Refining handover plan", account: "Bharat Refining Co.", dealIndex: 6, dueOffset: 6, assigneeId: manager.id },
    { title: "Log Helix champion call notes", account: "Helix Biologics", dealIndex: 10, dueOffset: -5, assigneeId: sales.id },
    { title: "Send ABC RFP clarifying questions", account: "ABC Airlines", dealIndex: 1, dueOffset: 2, assigneeId: sales.id },
    { title: "Renewal check-in with XYZ Energy", account: "XYZ Energy", dealIndex: 4, dueOffset: 9, assigneeId: sales.id },
  ];

  for (const task of taskSeeds) {
    const acc = accounts[task.account]!;
    const deal = deals[task.dealIndex];
    await db.task.create({
      data: {
        title: task.title,
        dueDate: daysAhead(task.dueOffset),
        status: "OPEN",
        assigneeId: task.assigneeId,
        accountId: acc.id,
        dealId: deal?.id,
      },
    });
  }
  // one completed task for history
  await db.task.create({
    data: {
      title: "Send ABC Airlines initial capability deck",
      dueDate: daysAgo(9),
      status: "DONE",
      assigneeId: sales.id,
      accountId: accounts["ABC Airlines"]!.id,
      dealId: deals[0]?.id,
    },
  });

  console.log(
    `✓ Seed complete — ${3} users, ${Object.keys(accounts).length} accounts, ${activityCount} activities, ${deals.length} deals.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
