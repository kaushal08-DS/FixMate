import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ADMIN_EMAILS = [
  "kaushalgaikwad810@gmail.com",
  "smartkaushal13@gmail.com"
];

// Load Mock DB
const DB_PATH = path.join(process.cwd(), "data", "db.json");

function readDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading database:", error);
  }
  return { customers: [], workers: [], bookings: [], messages: [], tickets: [], notifications: [], coupons: [] };
}

function writeDB(data: any) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Lazy Initialize Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// ==================== AUTH API ====================

// Customer Login/Register
app.post("/api/auth/customer-login", (req, res) => {
  const { mobile, email, name } = req.body;
  if (!mobile || !name) {
    return res.status(400).json({ error: "Mobile number and Name are required" });
  }

  const db = readDB();
  let customer = db.customers.find((c: any) => c.mobile === mobile);

  if (!customer) {
    customer = {
      id: "c_" + Date.now(),
      name,
      mobile,
      email: email || "",
      addresses: [
        { id: "addr_" + Date.now(), tag: "Home", details: "Bolinj, Virar West, Maharashtra 401303" }
      ]
    };
    db.customers.push(customer);
    writeDB(db);
  } else {
    // Update existing customer info if provided
    let updated = false;
    if (name && customer.name !== name) { customer.name = name; updated = true; }
    if (email && customer.email !== email) { customer.email = email; updated = true; }
    if (updated) {
      writeDB(db);
    }
  }

  // Generate lightweight session token (simply base64 encoded user info for demo reliability)
  const token = Buffer.from(JSON.stringify({ id: customer.id, role: "customer", mobile: customer.mobile })).toString("base64");
  res.json({ token, user: { id: customer.id, role: "customer", name: customer.name, mobile: customer.mobile, email: customer.email, addresses: customer.addresses } });
});

// Worker Register
app.post("/api/auth/worker-register", (req, res) => {
  const { name, storeName, storeAddress, mobile, email, category, bankDetails, serviceAreas } = req.body;
  if (!name || !mobile || !email || !category || !storeAddress) {
    return res.status(400).json({ error: "Required fields are missing: Name, Mobile, Email, Category, and Store Address." });
  }

  const db = readDB();
  const existing = db.workers.find((w: any) => w.email === email || w.mobile === mobile);
  if (existing) {
    return res.status(400).json({ error: "A worker with this email or mobile number already exists." });
  }

  const newWorker = {
    id: "w_" + Date.now(),
    name,
    storeName: storeName || `${name}'s Services`,
    storeAddress,
    mobile,
    email,
    status: "PENDING", // Initial state
    category,
    rating: 0,
    reviewCount: 0,
    earningsWeekly: 0,
    earningsMonthly: 0,
    isAvailable: true,
    serviceAreas: serviceAreas || ["Virar West", "Bolinj"],
    bankDetails: bankDetails || { bankName: "", accountNumber: "", ifscCode: "" }
  };

  db.workers.push(newWorker);
  
  // Also push a system notification to admins
  const notification = {
    id: "notif_" + Date.now(),
    userId: "admin",
    text: `New worker registration pending approval: ${name} (${category})`,
    type: "alert",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notification);

  writeDB(db);

  res.json({ success: true, message: "Registration successful! Your account is pending review by the admin team.", worker: newWorker });
});

// Worker Login
app.post("/api/auth/worker-login", (req, res) => {
  const { email, mobile } = req.body;
  if (!email && !mobile) {
    return res.status(400).json({ error: "Please provide either Email or Mobile Number." });
  }

  const db = readDB();
  const worker = db.workers.find((w: any) => (email && w.email === email) || (mobile && w.mobile === mobile));

  if (!worker) {
    return res.status(404).json({ error: "No registered worker profile found with these details." });
  }

  const token = Buffer.from(JSON.stringify({ id: worker.id, role: "worker", email: worker.email })).toString("base64");
  res.json({ token, user: { id: worker.id, role: "worker", name: worker.name, storeName: worker.storeName, status: worker.status, category: worker.category, mobile: worker.mobile, email: worker.email, isAvailable: worker.isAvailable, rating: worker.rating, serviceAreas: worker.serviceAreas, bankDetails: worker.bankDetails, earningsWeekly: worker.earningsWeekly, earningsMonthly: worker.earningsMonthly } });
});

// Admin Authentication
app.post("/api/auth/admin-login", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  if (!ADMIN_EMAILS.includes(email.toLowerCase().trim())) {
    return res.status(401).json({ error: "Unauthorized: Predefined Admin Access Only" });
  }

  const token = Buffer.from(JSON.stringify({ email, role: "admin" })).toString("base64");
  res.json({ token, user: { email, role: "admin", name: email.split("@")[0] } });
});

// ==================== WORKERS API ====================

// Get all workers (Approved ones for client listing)
app.get("/api/workers", (req, res) => {
  const db = readDB();
  const approved = db.workers.filter((w: any) => w.status === "APPROVED");
  res.json(approved);
});

// Get all workers (All including pending, suspended for Admin)
app.get("/api/admin/workers", (req, res) => {
  const db = readDB();
  res.json(db.workers);
});

// Update worker status (Approve, Reject, Suspend)
app.put("/api/admin/workers/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // APPROVED, REJECTED, SUSPENDED

  if (!["PENDING", "APPROVED", "REJECTED", "SUSPENDED"].includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  const db = readDB();
  const workerIndex = db.workers.findIndex((w: any) => w.id === id);
  if (workerIndex === -1) {
    return res.status(404).json({ error: "Worker not found" });
  }

  db.workers[workerIndex].status = status;

  // Add system notification for worker
  const notification = {
    id: "notif_" + Date.now(),
    userId: db.workers[workerIndex].email,
    text: `Your FixMate partner account status has been updated to: ${status}`,
    type: status === "APPROVED" ? "success" : "warning",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notification);

  writeDB(db);
  res.json({ success: true, worker: db.workers[workerIndex] });
});

// Update worker availability & settings
app.put("/api/workers/:id", (req, res) => {
  const { id } = req.params;
  const { isAvailable, serviceAreas, bankDetails } = req.body;

  const db = readDB();
  const workerIndex = db.workers.findIndex((w: any) => w.id === id);
  if (workerIndex === -1) {
    return res.status(404).json({ error: "Worker not found" });
  }

  if (isAvailable !== undefined) db.workers[workerIndex].isAvailable = isAvailable;
  if (serviceAreas !== undefined) db.workers[workerIndex].serviceAreas = serviceAreas;
  if (bankDetails !== undefined) db.workers[workerIndex].bankDetails = bankDetails;

  writeDB(db);
  res.json({ success: true, worker: db.workers[workerIndex] });
});

// ==================== BOOKINGS API ====================

// Create booking
app.post("/api/bookings", (req, res) => {
  const { category, customerName, customerPhone, customerEmail, address, date, time, problemDescription, emergencyOption, photoUrl, photoUrls } = req.body;
  if (!category || !customerName || !customerPhone || !address || !date || !time) {
    return res.status(400).json({ error: "All required booking fields are missing." });
  }

  const db = readDB();
  const emergencyFee = emergencyOption === "30_MIN" ? 300 : emergencyOption === "1_HOUR" ? 150 : emergencyOption === "2_HOUR" ? 75 : 0;

  const cleanDescription = problemDescription ? problemDescription.trim() : "";
  const cleanPhotoUrl = photoUrl || (photoUrls && photoUrls[0]) || "";
  const cleanPhotoUrls = photoUrls || (photoUrl ? [photoUrl] : []);

  const newBooking = {
    id: "b_" + Date.now(),
    category,
    customerName,
    customerPhone,
    customerEmail: customerEmail || "",
    address,
    date,
    time,
    problemDescription: cleanDescription,
    photoUrl: cleanPhotoUrl,
    photoUrls: cleanPhotoUrls,
    status: "PENDING_ACCEPTANCE",
    emergencyOption: emergencyOption || "NONE",
    emergencyFee,
    paymentStatus: "PENDING",
    createdAt: new Date().toISOString()
  };

  db.bookings.push(newBooking);

  // Send system notifications to matching workers
  const eligibleWorkers = db.workers.filter((w: any) => w.status === "APPROVED" && w.category.toLowerCase() === category.toLowerCase() && w.isAvailable);
  eligibleWorkers.forEach((w: any) => {
    db.notifications.push({
      id: "notif_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      userId: w.email,
      text: `New ${category} job lead available in Virar! Accept request now.`,
      type: "info",
      read: false,
      createdAt: new Date().toISOString()
    });
  });

  writeDB(db);
  res.json({ success: true, booking: newBooking });
});

// Get Bookings (Filter by customer mobile, workerId, or get all for admin)
app.get("/api/bookings", (req, res) => {
  const { customerPhone, workerId } = req.query;
  const db = readDB();

  let filtered = db.bookings;
  if (customerPhone) {
    filtered = filtered.filter((b: any) => b.customerPhone === customerPhone);
  } else if (workerId) {
    filtered = filtered.filter((b: any) => b.workerId === workerId);
  }

  // Sort by newest created
  filtered.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(filtered);
});

// Update Booking Status
app.put("/api/bookings/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, workerId, workerName, amount, completedPhotoUrl, paymentMethod, rating, reviewText, reviewReply } = req.body;

  const db = readDB();
  const bIndex = db.bookings.findIndex((b: any) => b.id === id);
  if (bIndex === -1) {
    return res.status(404).json({ error: "Booking not found" });
  }

  const booking = db.bookings[bIndex];

  if (status) booking.status = status;
  if (workerId) {
    booking.workerId = workerId;
    const worker = db.workers.find((w: any) => w.id === workerId);
    if (worker) booking.workerName = worker.name;
  }
  if (workerName) booking.workerName = workerName;
  if (amount !== undefined) booking.amount = amount;
  if (completedPhotoUrl !== undefined) booking.completedPhotoUrl = completedPhotoUrl;
  if (paymentMethod !== undefined) booking.paymentMethod = paymentMethod;

  // Add QR code URL simulator when Service Completed & amount set
  if (status === "SERVICE_COMPLETED" && amount > 0) {
    // Generate UPI standard QR Code link pointing to simulation
    const upiLink = `upi://pay?pa=fixmate@upi&pn=FixMate&am=${amount}&cu=INR&tn=FixMate%20Job%20${id}`;
    booking.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}`;
  }

  if (status === "COMPLETED") {
    booking.paymentStatus = "SUCCESS";
    // Add completed earnings to worker
    if (booking.workerId) {
      const workerIndex = db.workers.findIndex((w: any) => w.id === booking.workerId);
      if (workerIndex !== -1) {
        const jobAmt = booking.amount || 0;
        db.workers[workerIndex].earningsWeekly += jobAmt;
        db.workers[workerIndex].earningsMonthly += jobAmt;
      }
    }
  }

  // Submit Rating & Review
  if (rating !== undefined) {
    booking.rating = rating;
    booking.reviewText = reviewText || "";
    booking.reviewDate = new Date().toISOString();

    // Recalculate Worker Rating
    if (booking.workerId) {
      const wJobs = db.bookings.filter((b: any) => b.workerId === booking.workerId && b.rating !== undefined);
      const totalStars = wJobs.reduce((sum: number, b: any) => sum + (b.rating || 0), 0);
      const workerIndex = db.workers.findIndex((w: any) => w.id === booking.workerId);
      if (workerIndex !== -1) {
        db.workers[workerIndex].rating = Number((totalStars / wJobs.length).toFixed(1)) || 5.0;
        db.workers[workerIndex].reviewCount = wJobs.length;
      }
    }
  }

  // Reply to review
  if (reviewReply !== undefined) {
    booking.reviewReply = reviewReply;
  }

  // Trigger Notifications depending on state transition
  if (status === "WORKER_ACCEPTED") {
    db.notifications.push({
      id: "notif_" + Date.now(),
      userId: booking.customerPhone,
      text: `Your service request for ${booking.category} has been accepted by ${booking.workerName || "a local expert"}!`,
      type: "success",
      read: false,
      createdAt: new Date().toISOString()
    });
  } else if (status === "WORKER_TRAVELLING") {
    db.notifications.push({
      id: "notif_" + Date.now(),
      userId: booking.customerPhone,
      text: `${booking.workerName} is travelling to your address. View ETA in dashboard.`,
      type: "info",
      read: false,
      createdAt: new Date().toISOString()
    });
  } else if (status === "WORKER_ARRIVED") {
    db.notifications.push({
      id: "notif_" + Date.now(),
      userId: booking.customerPhone,
      text: `${booking.workerName} has arrived at your location.`,
      type: "info",
      read: false,
      createdAt: new Date().toISOString()
    });
  } else if (status === "SERVICE_STARTED") {
    db.notifications.push({
      id: "notif_" + Date.now(),
      userId: booking.customerPhone,
      text: `Work is now under progress for your ${booking.category} booking.`,
      type: "info",
      read: false,
      createdAt: new Date().toISOString()
    });
  } else if (status === "SERVICE_COMPLETED") {
    db.notifications.push({
      id: "notif_" + Date.now(),
      userId: booking.customerPhone,
      text: `Work is completed! Please check completed photos, scan QR code displayed by worker, and confirm payment.`,
      type: "success",
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  writeDB(db);
  res.json({ success: true, booking });
});

// ==================== CHAT API ====================

// Get messages for booking
app.get("/api/messages/:bookingId", (req, res) => {
  const { bookingId } = req.params;
  const db = readDB();
  const filtered = db.messages.filter((m: any) => m.bookingId === bookingId);
  res.json(filtered);
});

// Send message
app.post("/api/messages", (req, res) => {
  const { bookingId, senderType, text, imageUrl, voiceUrl, location } = req.body;
  if (!bookingId || !senderType) {
    return res.status(400).json({ error: "BookingId and SenderType are required" });
  }

  const db = readDB();
  const newMessage = {
    id: "m_" + Date.now(),
    bookingId,
    senderType,
    text,
    imageUrl,
    voiceUrl,
    location,
    timestamp: new Date().toISOString(),
    read: false
  };

  db.messages.push(newMessage);
  writeDB(db);
  res.json({ success: true, message: newMessage });
});

// ==================== SUPPORT TICKETS ====================

app.post("/api/tickets", (req, res) => {
  const { customerName, email, subject, message } = req.body;
  if (!customerName || !email || !subject || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = readDB();
  const newTicket = {
    id: "t_" + Date.now(),
    customerName,
    email,
    subject,
    message,
    status: "OPEN",
    createdAt: new Date().toISOString()
  };

  db.tickets.push(newTicket);
  writeDB(db);
  res.json({ success: true, ticket: newTicket });
});

app.get("/api/admin/tickets", (req, res) => {
  const db = readDB();
  res.json(db.tickets);
});

app.put("/api/admin/tickets/:id", (req, res) => {
  const { id } = req.params;
  const { status, reply } = req.body;

  const db = readDB();
  const idx = db.tickets.findIndex((t: any) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  if (status) db.tickets[idx].status = status;
  if (reply !== undefined) db.tickets[idx].reply = reply;

  writeDB(db);
  res.json({ success: true, ticket: db.tickets[idx] });
});

// Get registered customers for Admin Dashboard
app.get("/api/admin/customers", (req, res) => {
  const db = readDB();
  res.json(db.customers || []);
});

// Optional, developer-only sandbox seeding endpoint
app.post("/api/admin/dev-seed", (req, res) => {
  const seedData = {
    customers: [
      {
        id: "c1",
        name: "Kaushal Gaikwad",
        mobile: "9876543210",
        email: "kaushalgaikwad810@gmail.com",
        addresses: [
          { id: "addr1", tag: "Home", details: "Flat 402, Shree Heights, Bolinj, Virar West, Maharashtra 401303" },
          { id: "addr2", tag: "Work", details: "Global Tech Park, Sector 4, Vasai East, Maharashtra 401208" }
        ]
      },
      {
        id: "c2",
        name: "Rohan Sharma",
        mobile: "9988776655",
        email: "rohan@example.com",
        addresses: [
          { id: "addr3", tag: "Home", details: "Block B, Regency Park, Virar East, Maharashtra 401303" }
        ]
      }
    ],
    workers: [
      {
        id: "w1",
        name: "Ramesh Kumar",
        storeName: "Virar Quick Plumbing Solutions",
        storeAddress: "Shop 12, Sai Ashish Plaza, Station Road, Virar West, Maharashtra 401303",
        mobile: "8877665544",
        email: "ramesh@example.com",
        status: "APPROVED",
        category: "Plumber",
        rating: 4.8,
        reviewCount: 24,
        earningsWeekly: 4200,
        earningsMonthly: 18500,
        isAvailable: true,
        serviceAreas: ["Virar West", "Virar East", "Bolinj"],
        bankDetails: { bankName: "State Bank of India", accountNumber: "12345678901", ifscCode: "SBIN0001032" }
      },
      {
        id: "w2",
        name: "Sanjay Vishwakarma",
        storeName: "Sanjay Electrical Works & Repair",
        storeAddress: "Gala No 3, Gokul Township, Bolinj Road, Virar West, Maharashtra 401303",
        mobile: "7766554433",
        email: "sanjay@example.com",
        status: "APPROVED",
        category: "Electrician",
        rating: 4.9,
        reviewCount: 38,
        earningsWeekly: 6800,
        earningsMonthly: 29400,
        isAvailable: true,
        serviceAreas: ["Virar West", "Vasai Road", "Nallasopara"],
        bankDetails: { bankName: "HDFC Bank", accountNumber: "98765432109", ifscCode: "HDFC0000214" }
      },
      {
        id: "w3",
        name: "Mohammad Ali",
        storeName: "Pro AC Cooling & Services",
        storeAddress: "Shop 5, Evershine Avenue, Vasai East, Maharashtra 401208",
        mobile: "9911223344",
        email: "ali@example.com",
        status: "APPROVED",
        category: "AC Repair",
        rating: 0,
        reviewCount: 0,
        earningsWeekly: 0,
        earningsMonthly: 0,
        isAvailable: true,
        serviceAreas: ["Vasai West", "Vasai East", "Virar"],
        bankDetails: { bankName: "ICICI Bank", accountNumber: "55443322110", ifscCode: "ICIC0000023" }
      },
      {
        id: "w4",
        name: "Vijay Panchal",
        storeName: "Panchal Woodcrafts & Assembly",
        storeAddress: "Shop 2, Viva College Road, Bolinj, Virar West, Maharashtra 401303",
        mobile: "8899001122",
        email: "vijay@example.com",
        status: "APPROVED",
        category: "Carpenter",
        rating: 4.6,
        reviewCount: 12,
        earningsWeekly: 3100,
        earningsMonthly: 12400,
        isAvailable: false,
        serviceAreas: ["Virar West"],
        bankDetails: { bankName: "Bank of Baroda", accountNumber: "44332211009", ifscCode: "BARB0VIRARW" }
      }
    ],
    bookings: [
      {
        id: "b1",
        category: "AC Repair",
        customerName: "Kaushal Gaikwad",
        customerPhone: "9876543210",
        customerEmail: "kaushalgaikwad810@gmail.com",
        address: "Flat 402, Shree Heights, Bolinj, Virar West, Maharashtra 401303",
        date: "2026-07-12",
        time: "14:00",
        problemDescription: "The bedroom split AC is not blowing cold air. There is a continuous hissing sound from the indoor unit, and the compressor outside clicks every few minutes but doesn't start properly.",
        status: "PENDING_ACCEPTANCE",
        emergencyOption: "30_MIN",
        emergencyFee: 300,
        paymentStatus: "PENDING",
        createdAt: "2026-07-11T04:20:00Z"
      },
      {
        id: "b2",
        category: "Electrician",
        customerName: "Kaushal Gaikwad",
        customerPhone: "9876543210",
        customerEmail: "kaushalgaikwad810@gmail.com",
        address: "Flat 402, Shree Heights, Bolinj, Virar West, Maharashtra 401303",
        date: "2026-07-11",
        time: "09:00",
        problemDescription: "Three power sockets in the master bedroom stopped working after we turned on the heavy vacuum cleaner. I suspect the internal wiring burned out or a switch is faulty.",
        status: "SERVICE_STARTED",
        workerId: "w2",
        workerName: "Sanjay Vishwakarma",
        emergencyOption: "NONE",
        paymentStatus: "PENDING",
        createdAt: "2026-07-11T01:10:00Z"
      },
      {
        id: "b3",
        category: "Plumber",
        customerName: "Kaushal Gaikwad",
        customerPhone: "9876543210",
        customerEmail: "kaushalgaikwad810@gmail.com",
        address: "Flat 402, Shree Heights, Bolinj, Virar West, Maharashtra 401303",
        date: "2026-07-10",
        time: "10:30",
        problemDescription: "Kitchen sink has been leaking continuously. Water is dripping under the cabinet and damaging the wood. I think the connection pipe is rusted.",
        status: "COMPLETED",
        workerId: "w1",
        workerName: "Ramesh Kumar",
        emergencyOption: "NONE",
        completedPhotoUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600",
        paymentStatus: "SUCCESS",
        paymentMethod: "UPI",
        amount: 950,
        rating: 5,
        reviewText: "Excellent service! Ramesh arrived on time, was extremely polite, replaced the corroded PVC pipe under 20 minutes, and showed me the dynamic payment QR code directly on his phone. Scanning & paying was smooth. High-quality startup experience!",
        reviewDate: "2026-07-10T11:45:00Z",
        createdAt: "2026-07-10T08:00:00Z"
      }
    ],
    messages: [
      {
        id: "msg1",
        bookingId: "b2",
        senderType: "worker",
        text: "Hello Kaushal, I have accepted your request. I am wrapping up a nearby job and will start travelling to your location in 10 minutes.",
        timestamp: "2026-07-11T01:30:00Z",
        read: true
      },
      {
        id: "msg2",
        bookingId: "b2",
        senderType: "customer",
        text: "Sure Sanjay, thank you! Please call me if you face any difficulty finding the building, it's just opposite Bolinj Petrol Pump.",
        timestamp: "2026-07-11T01:35:00Z",
        read: true
      }
    ],
    tickets: [
      {
        id: "t1",
        customerName: "Kaushal Gaikwad",
        email: "kaushalgaikwad810@gmail.com",
        subject: "Can I edit my booking date?",
        message: "I booked an AC technician for Sunday, but I need to postpone it to Tuesday because of a change in my schedule. How can I do this?",
        status: "OPEN",
        createdAt: "2026-07-11T03:45:00Z"
      }
    ],
    notifications: [
      {
        id: "n1",
        userId: "9876543210",
        text: "Your plumber booking has been successfully completed. View invoice and download QR payment receipt.",
        type: "success",
        read: false,
        createdAt: "2026-07-10T11:45:00Z"
      },
      {
        id: "n2",
        userId: "9876543210",
        text: "Sanjay Vishwakarma has arrived at your location for your Electrical repair service.",
        type: "info",
        read: false,
        createdAt: "2026-07-11T02:00:00Z"
      }
    ],
    coupons: [
      {
        code: "FIXMATE20",
        discountPercent: 20,
        description: "20% off on your first completed job",
        expiryDate: "2026-12-31"
      },
      {
        code: "VIRARSPECIAL",
        discountPercent: 15,
        description: "15% off special local service discount",
        expiryDate: "2026-08-31"
      }
    ]
  };

  writeDB(seedData);
  res.json({ success: true, message: "Database seeded successfully with local test data." });
});

// Reset database endpoint to return to pristine empty state
app.post("/api/admin/clear-db", (req, res) => {
  const emptyData = {
    customers: [],
    workers: [],
    bookings: [],
    messages: [],
    tickets: [],
    notifications: [],
    coupons: [
      {
        code: "FIXMATE20",
        discountPercent: 20,
        description: "20% off on your first completed job",
        expiryDate: "2026-12-31"
      },
      {
        code: "VIRARSPECIAL",
        discountPercent: 15,
        description: "15% off special local service discount",
        expiryDate: "2026-08-31"
      }
    ]
  };
  writeDB(emptyData);
  res.json({ success: true, message: "Database cleared successfully to 100% empty state." });
});

// ==================== NOTIFICATIONS API ====================

app.get("/api/notifications", (req, res) => {
  const { userId } = req.query; // can be phone number or worker email or 'admin'
  const db = readDB();
  const filtered = db.notifications.filter((n: any) => n.userId === userId || (userId === "admin" && n.userId === "admin"));
  res.json(filtered);
});

app.put("/api/notifications/mark-read", (req, res) => {
  const { userId } = req.body;
  const db = readDB();
  db.notifications.forEach((n: any) => {
    if (n.userId === userId) {
      n.read = true;
    }
  });
  writeDB(db);
  res.json({ success: true });
});

// ==================== AI ESTIMATOR & ASSISTANT API ====================

app.post("/api/ai/estimate", async (req, res) => {
  const { problemDescription, category, photoUrl, photoUrls } = req.body;

  const desc = problemDescription ? problemDescription.trim() : "";
  const photosList = photoUrls || (photoUrl ? [photoUrl] : []);

  // Fallback defaults
  const fallbackResponse = {
    predictedIssue: desc ? `General ${category || "Service"} Repair` : `Inspection of ${category || "Service"}`,
    complexity: "MEDIUM",
    toolsNeeded: ["Standard repair kit", "Insulation tape", "Diagnostic multitester"],
    estimatedDuration: "1-2 hours",
    difficultyJustification: desc 
      ? "Requires on-site inspection. The technician will diagnose the core electrical/plumbing layout first."
      : "No detailed description or photos provided. The expert partner will perform a physical diagnosis on-site.",
    suggestedEmergencyCharge: 150
  };

  const ai = getGeminiClient();
  if (!ai) {
    // Return mock prediction if key is absent
    return res.json({
      aiAnalysis: fallbackResponse,
      isRealGemini: false,
      message: "Showing expert structural rule-based estimation. Add your Gemini API Key in Settings to unlock real-time Gemini AI analysis!"
    });
  }

  try {
    let prompt = "";
    if (!desc && photosList.length === 0) {
      prompt = `You are the core AI Expert Diagnostic Engine of FixMate, a premium home services platform in India.
      Analyze a general inspection request for the service category: "${category || "General Repair"}".
      The customer has requested a booking but did not write a detailed text description or upload a photo. They want a standard on-site diagnostic and repair.
      
      Predict the following structured parameters and return them EXACTLY in JSON format:
      1. predictedIssue: A precise, human-readable name of the predicted technical issue (e.g. "Standard ${category || "Service"} General Diagnosis").
      2. complexity: Complexity level ('LOW', 'MEDIUM', 'HIGH').
      3. toolsNeeded: An array of 3-5 specific standard tools, diagnostic instruments, or replacement parts that are essential for inspecting and testing this category on-site.
      4. estimatedDuration: Range of estimated inspection and minor repair time (e.g. "30-45 mins", "1-2 hours").
      5. difficultyJustification: A short, elegant 1-2 sentence technical analysis explaining that a physical visual check is required to diagnose the precise fault on-site.
      6. suggestedEmergencyCharge: Recommended priority charge in INR if booked as emergency (integer between 50 and 300).
      
      Ensure your response is valid JSON only. Do not wrap in markdown or output anything else outside the JSON object.`;
    } else {
      prompt = `You are the core AI Expert Diagnostic Engine of FixMate, a premium home services platform in India.
      Analyze the customer's self-reported problem description and/or attached fault photos for the service category: "${category || "General Repair"}".
      
      Customer Complaint Description: "${desc || "No text description provided."}"
      Attached fault photos / references: [${photosList.join(", ")}]
      
      Predict the following structured parameters and return them EXACTLY in JSON format:
      1. predictedIssue: A precise, human-readable name of the predicted technical issue.
      2. complexity: Complexity level ('LOW', 'MEDIUM', 'HIGH').
      3. toolsNeeded: An array of 3-5 specific tools, replacement materials, or instruments the worker should bring based on this description and/or photos.
      4. estimatedDuration: Range of estimated resolution time (e.g. "30-45 mins", "1.5 hours").
      5. difficultyJustification: A short, elegant 1-2 sentence technical analysis/justification explaining what causes this issue and why the estimated complexity was selected.
      6. suggestedEmergencyCharge: Recommended priority charge in INR if booked as emergency (integer between 50 and 300).
      
      Ensure your response is valid JSON only. Do not wrap in markdown or output anything else outside the JSON object.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedIssue: { type: Type.STRING },
            complexity: { type: Type.STRING },
            toolsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedDuration: { type: Type.STRING },
            difficultyJustification: { type: Type.STRING },
            suggestedEmergencyCharge: { type: Type.INTEGER }
          },
          required: ["predictedIssue", "complexity", "toolsNeeded", "estimatedDuration", "difficultyJustification", "suggestedEmergencyCharge"]
        }
      }
    });

    const aiText = response.text ? response.text.trim() : "";
    let aiJson;
    try {
      aiJson = JSON.parse(aiText);
    } catch {
      aiJson = fallbackResponse;
    }

    res.json({
      aiAnalysis: aiJson,
      isRealGemini: true
    });

  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.json({
      aiAnalysis: fallbackResponse,
      isRealGemini: false,
      error: error.message
    });
  }
});

// AI Customer Assistant Chat Route
app.post("/api/ai/assistant", async (req, res) => {
  const { messages, userProfile } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  const latestMessage = messages[messages.length - 1]?.content;

  const fallbackText = "I am here to guide you with FixMate! Since this is a lightweight session, please select a service from our main menu or describe your problem in detail inside the booking checkout form to let our expert mechanics fix it. If you have any booking, our technician will visit, complete the work, and show you a dynamic QR code to scan and pay directly.";

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      text: `[Smart Assistant] Hello ${userProfile?.name || "there"}! I'm here to assist you with FixMate Home Services. Since our Gemini AI key is not configured, here's a quick guide:
      - We support Plumber, Electrician, Carpenter, and more.
      - We do NOT show upfront fixed prices. Our certified technician visits your location, does the job, and generates a dynamic QR code for easy scanning & payments!
      How can I assist you with local service scheduling in Virar today?`,
      isRealGemini: false
    });
  }

  try {
    const formattedHistory = messages.map((m: any) => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.content}`).join("\n");

    const prompt = `You are the premium FixMate AI Assistant. FixMate is India's premium local on-demand home services startup (focused on local cities like Virar, Vasai).
    
    Our core operating model is unique:
    - Zero upfront fixed pricing. We do not display fixed price lists. Customers describe their issue, workers visit, complete the service, and then present a dynamic QR payment code for UPI, Card, or Cash payments.
    - Workers are verified, approved by admin, and local.
    - We have Emergency Services (within 30m, 1h, 2h) with automated premium charges.
    
    Customer Profile: Name: ${userProfile?.name || "Kaushal"}, Phone: ${userProfile?.mobile || "9876543210"}, Email: ${userProfile?.email || "kaushalgaikwad810@gmail.com"}.
    
    Conversation History:
    ${formattedHistory}
    
    Assistant:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({
      text: response.text ? response.text.trim() : fallbackText,
      isRealGemini: true
    });
  } catch (error: any) {
    res.json({
      text: fallbackText,
      isRealGemini: false,
      error: error.message
    });
  }
});


// ==================== VITE MIDDLEWARE AND SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FixMate Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
