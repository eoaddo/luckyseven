const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const db = new Database(path.join(__dirname, "gym.db"));
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS Membership (
      MembershipID INTEGER PRIMARY KEY,
      MembershipType TEXT NOT NULL UNIQUE,
      MonthlyFee INTEGER NOT NULL CHECK (MonthlyFee > 0),
      Duration INTEGER NOT NULL CHECK (Duration > 0)
  );
  CREATE TABLE IF NOT EXISTS Employee (
      EmployeeID INTEGER PRIMARY KEY,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      Role TEXT NOT NULL CHECK (Role IN ('Trainer', 'Front Desk', 'Manager', 'Maintenance'))
  );
  CREATE TABLE IF NOT EXISTS Trainer (
      EmployeeID INTEGER PRIMARY KEY,
      CertificationType TEXT NOT NULL,
      Specialization TEXT NOT NULL,
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS Equipment (
      EquipmentID INTEGER PRIMARY KEY,
      EmployeeID INTEGER NOT NULL,
      EquipmentName TEXT NOT NULL,
      PurchaseDate TEXT NOT NULL,
      Status TEXT NOT NULL CHECK (Status IN ('Operational', 'Maintenance', 'Out of Order')),
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS Member (
      MemberID INTEGER PRIMARY KEY,
      MembershipID INTEGER NOT NULL,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      MembershipStatus TEXT NOT NULL CHECK (MembershipStatus IN ('Active', 'Inactive', 'Suspended')),
      FOREIGN KEY (MembershipID) REFERENCES Membership(MembershipID)
  );
  CREATE TABLE IF NOT EXISTS FitnessClass (
      ClassID INTEGER PRIMARY KEY,
      TrainerID INTEGER NOT NULL,
      ClassName TEXT NOT NULL,
      ScheduleTime TEXT NOT NULL,
      RoomNumber TEXT NOT NULL,
      MaxCapacity INTEGER NOT NULL CHECK (MaxCapacity > 0),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS TrainingSession (
      SessionID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      TrainerID INTEGER NOT NULL,
      SessionDate TEXT NOT NULL,
      SessionTime TEXT NOT NULL,
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS ClassEnrollment (
      EnrollmentID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      ClassID INTEGER NOT NULL,
      EnrollmentDate TEXT NOT NULL,
      UNIQUE (MemberID, ClassID),
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (ClassID) REFERENCES FitnessClass(ClassID)
  );
`);

const planCount = db.prepare("SELECT COUNT(*) AS count FROM Membership").get().count;
if (planCount === 0) {
  db.exec(`
    INSERT INTO Membership VALUES
    (1, 'Basic Monthly', 35, 1),
    (2, 'Standard Quarterly', 95, 3),
    (3, 'Pro Annual', 360, 12),
    (4, 'Student Pass', 25, 1),
    (5, 'VIP All-Access', 75, 1),
    (6, 'Weekend Warrior', 20, 1);

    INSERT INTO Employee VALUES
    (1, 'Marcus', 'Vance', 'mvance@luckyseven.com', '555-0101', '1990-04-12', 'Trainer'),
    (2, 'Elena', 'Rostova', 'erostova@luckyseven.com', '555-0102', '1992-08-23', 'Trainer'),
    (3, 'Devon', 'Brooks', 'dbrooks@luckyseven.com', '555-0103', '1988-11-05', 'Trainer'),
    (4, 'Maya', 'Lin', 'mlin@luckyseven.com', '555-0104', '1995-02-19', 'Trainer'),
    (5, 'Carlos', 'Gomez', 'cgomez@luckyseven.com', '555-0105', '1991-06-30', 'Trainer'),
    (6, 'Tasha', 'Jenkins', 'tjenkins@luckyseven.com', '555-0106', '1993-09-14', 'Trainer'),
    (7, 'Liam', 'OConnor', 'loconnor@luckyseven.com', '555-0107', '1998-01-10', 'Front Desk'),
    (8, 'Chloe', 'Bennett', 'cbennett@luckyseven.com', '555-0108', '1999-05-22', 'Front Desk'),
    (9, 'Samir', 'Patel', 'spatel@luckyseven.com', '555-0109', '1985-12-03', 'Manager'),
    (10, 'Hannah', 'Kim', 'hkim@luckyseven.com', '555-0110', '1996-07-17', 'Front Desk'),
    (11, 'Victor', 'Stone', 'vstone@luckyseven.com', '555-0111', '1982-03-28', 'Maintenance'),
    (12, 'Grace', 'Miller', 'gmiller@luckyseven.com', '555-0112', '1994-10-09', 'Maintenance');

    INSERT INTO Trainer VALUES
    (1, 'NASM-CPT', 'Strength & Conditioning'),
    (2, 'ACE-GFI', 'HIIT & Cardio'),
    (3, 'CSCS', 'Olympic Weightlifting'),
    (4, 'RYT-500', 'Yoga & Mobility'),
    (5, 'ISSA-CPT', 'Boxing & Endurance'),
    (6, 'NASM-PES', 'Athletic Performance');

    INSERT INTO Equipment VALUES
    (1, 11, 'Power Rack #1', '2024-01-15', 'Operational'),
    (2, 11, 'Concept2 Rower #1', '2024-02-10', 'Operational'),
    (3, 12, 'Treadmill Pro #3', '2023-11-20', 'Maintenance'),
    (4, 11, 'Dumbbells Set (5-100lb)', '2024-01-15', 'Operational'),
    (5, 12, 'Cable Crossover Machine', '2023-09-05', 'Operational'),
    (6, 12, 'Assault AirBike #2', '2024-03-12', 'Out of Order');

    INSERT INTO Member VALUES
    (1, 3, 'Jordan', 'Taylor', 'jordan.t@email.com', '555-0201', '1997-05-14', 'Active'),
    (2, 1, 'Alex', 'Rivera', 'alex.r@email.com', '555-0202', '2000-09-21', 'Active'),
    (3, 5, 'Morgan', 'Lee', 'morgan.l@email.com', '555-0203', '1994-03-11', 'Active'),
    (4, 2, 'Casey', 'Morgan', 'casey.m@email.com', '555-0204', '1998-12-30', 'Inactive'),
    (5, 4, 'Riley', 'Cooper', 'riley.c@email.com', '555-0205', '2003-07-08', 'Active'),
    (6, 5, 'Taylor', 'Reed', 'taylor.r@email.com', '555-0206', '1991-11-19', 'Suspended'),
    (7, 3, 'Jamie', 'Brooks', 'jamie.b@email.com', '555-0207', '1996-02-25', 'Active');

    INSERT INTO FitnessClass VALUES
    (1, 1, 'Morning Barbell Club', 'Mon 07:00', 'Room A', 12),
    (2, 2, 'Inferno HIIT', 'Tue 17:30', 'Studio 1', 20),
    (3, 4, 'Power Vinyasa Flow', 'Wed 18:00', 'Studio 2', 15),
    (4, 5, 'Heavy Bag Boxing', 'Thu 18:30', 'Turf Zone', 16),
    (5, 3, 'Olympic Lifting Tech', 'Fri 16:00', 'Room A', 10),
    (6, 6, 'Saturday Sweat Circuit', 'Sat 10:00', 'Turf Zone', 25);

    INSERT INTO TrainingSession VALUES
    (1, 1, 1, '2026-12-04', '09:00'),
    (2, 2, 2, '2026-12-04', '10:30'),
    (3, 3, 3, '2026-12-05', '14:00'),
    (4, 5, 4, '2026-12-05', '16:00'),
    (5, 7, 5, '2026-12-06', '11:00'),
    (6, 1, 6, '2026-12-07', '15:30');

    INSERT INTO ClassEnrollment VALUES
    (1, 1, 1, '2026-11-20'),
    (2, 2, 2, '2026-11-21'),
    (3, 3, 3, '2026-11-22'),
    (4, 5, 4, '2026-11-23'),
    (5, 7, 1, '2026-11-24'),
    (6, 3, 5, '2026-11-25');
  `);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/classes", (req, res) => {
  const rows = db.prepare(`
    SELECT fc.ClassID, fc.ClassName, fc.ScheduleTime, fc.RoomNumber, fc.MaxCapacity,
           e.FirstName || ' ' || e.LastName AS TrainerName,
           (SELECT COUNT(*) FROM ClassEnrollment ce WHERE ce.ClassID = fc.ClassID) AS EnrolledCount
    FROM FitnessClass fc
    JOIN Trainer t ON fc.TrainerID = t.EmployeeID
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/coaches", (req, res) => {
  const rows = db.prepare(`
    SELECT t.EmployeeID, e.FirstName, e.LastName, t.CertificationType, t.Specialization
    FROM Trainer t
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/employees", (req, res) => {
  const rows = db.prepare(`
    SELECT EmployeeID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, Role
    FROM Employee
    ORDER BY EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/memberships", (req, res) => {
  res.json(db.prepare(`SELECT * FROM Membership`).all());
});

app.get("/api/members", (req, res) => {
  const rows = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    ORDER BY m.MemberID DESC
  `).all();
  res.json(rows);
});

app.get("/api/equipment", (req, res) => {
  const rows = db.prepare(`
    SELECT eq.EquipmentID, eq.EquipmentName, eq.PurchaseDate, eq.Status,
           e.FirstName || ' ' || e.LastName AS Technician
    FROM Equipment eq
    JOIN Employee e ON eq.EmployeeID = e.EmployeeID
    ORDER BY eq.EquipmentID
  `).all();
  res.json(rows);
});

app.post("/api/equipment/status", (req, res) => {
  const { EquipmentID, Status } = req.body;
  try {
    db.prepare(`UPDATE Equipment SET Status = ? WHERE EquipmentID = ?`).run(Status, EquipmentID);
    res.json({ success: true, message: `Updated equipment #${EquipmentID} status to '${Status}'.` });
  } catch {
    res.status(400).json({ error: "Invalid equipment status." });
  }
});

app.post("/api/members", (req, res) => {
  const { FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipID } = req.body;
  if (!FirstName || !LastName || !Email || !PhoneNumber || !DateOfBirth || !MembershipID) {
    return res.status(400).json({ error: "All fields are required to create your account." });
  }
  try {
    const info = db.prepare(`
      INSERT INTO Member (MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipStatus)
      VALUES (?, ?, ?, ?, ?, ?, 'Active')
    `).run(MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth);

    const newMember = db.prepare(`
      SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
      FROM Member m
      JOIN Membership ms ON m.MembershipID = ms.MembershipID
      WHERE m.MemberID = ?
    `).get(info.lastInsertRowid);

    res.json({ success: true, member: newMember });
  } catch {
    res.status(400).json({ error: "Account Creation Failed: That email address is already registered." });
  }
});

app.post("/api/login", (req, res) => {
  const { Email } = req.body;
  const member = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE LOWER(m.Email) = LOWER(?)
  `).get(Email);

  if (!member) {
    return res.status(404).json({ error: "No account found with that email. Create a new account first!" });
  }
  res.json({ success: true, member });
});

app.post("/api/purchase", (req, res) => {
  const { MemberID, MembershipID } = req.body;
  const plan = db.prepare(`SELECT MembershipType, MonthlyFee FROM Membership WHERE MembershipID = ?`).get(MembershipID);
  if (!plan) return res.status(404).json({ error: "Selected membership plan not found." });

  db.prepare(`UPDATE Member SET MembershipID = ?, MembershipStatus = 'Active' WHERE MemberID = ?`).run(MembershipID, MemberID);

  const updated = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE m.MemberID = ?
  `).get(MemberID);

  res.json({
    success: true,
    member: updated,
    message: `Payment Approved ($${plan.MonthlyFee})! ${updated.FirstName} is now Active on the ${plan.MembershipType} plan.`
  });
});

app.post("/api/enroll", (req, res) => {
  const { MemberID, ClassID } = req.body;
  const member = db.prepare(`SELECT FirstName, LastName, MembershipStatus FROM Member WHERE MemberID = ?`).get(MemberID);
  if (!member) return res.status(404).json({ error: "Member not found." });

  if (member.MembershipStatus !== "Active") {
    return res.status(400).json({
      error: `Rule Violation: ${member.FirstName} ${member.LastName} is '${member.MembershipStatus}'. Only Active members can enroll.`
    });
  }

  const cls = db.prepare(`SELECT ClassName, MaxCapacity FROM FitnessClass WHERE ClassID = ?`).get(ClassID);
  const count = db.prepare(`SELECT COUNT(*) AS total FROM ClassEnrollment WHERE ClassID = ?`).get(ClassID).total;
  if (cls && count >= cls.MaxCapacity) {
    return res.status(400).json({ error: `Rule Violation: ${cls.ClassName} has reached max capacity (${cls.MaxCapacity}).` });
  }

  const today = new Date().toISOString().split("T")[0];
  try {
    db.prepare(`INSERT INTO ClassEnrollment (MemberID, ClassID, EnrollmentDate) VALUES (?, ?, ?)`).run(MemberID, ClassID, today);
    res.json({ success: true, message: `Success: Enrolled ${member.FirstName} ${member.LastName} into ${cls.ClassName}!` });
  } catch {
    res.status(400).json({ error: `Rule Violation: ${member.FirstName} ${member.LastName} is already enrolled in ${cls.ClassName}.` });
  }
});

app.listen(3000, () => {
  console.log("Lucky Seven Gym server running at http://localhost:3000");
});
const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const db = new Database(path.join(__dirname, "gym.db"));
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS Membership (
      MembershipID INTEGER PRIMARY KEY,
      MembershipType TEXT NOT NULL UNIQUE,
      MonthlyFee INTEGER NOT NULL CHECK (MonthlyFee > 0),
      Duration INTEGER NOT NULL CHECK (Duration > 0)
  );
  CREATE TABLE IF NOT EXISTS Employee (
      EmployeeID INTEGER PRIMARY KEY,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      Role TEXT NOT NULL CHECK (Role IN ('Trainer', 'Front Desk', 'Manager', 'Maintenance'))
  );
  CREATE TABLE IF NOT EXISTS Trainer (
      EmployeeID INTEGER PRIMARY KEY,
      CertificationType TEXT NOT NULL,
      Specialization TEXT NOT NULL,
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS Equipment (
      EquipmentID INTEGER PRIMARY KEY,
      EmployeeID INTEGER NOT NULL,
      EquipmentName TEXT NOT NULL,
      PurchaseDate TEXT NOT NULL,
      Status TEXT NOT NULL CHECK (Status IN ('Operational', 'Maintenance', 'Out of Order')),
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS Member (
      MemberID INTEGER PRIMARY KEY,
      MembershipID INTEGER NOT NULL,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      MembershipStatus TEXT NOT NULL CHECK (MembershipStatus IN ('Active', 'Inactive', 'Suspended')),
      FOREIGN KEY (MembershipID) REFERENCES Membership(MembershipID)
  );
  CREATE TABLE IF NOT EXISTS FitnessClass (
      ClassID INTEGER PRIMARY KEY,
      TrainerID INTEGER NOT NULL,
      ClassName TEXT NOT NULL,
      ScheduleTime TEXT NOT NULL,
      RoomNumber TEXT NOT NULL,
      MaxCapacity INTEGER NOT NULL CHECK (MaxCapacity > 0),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS TrainingSession (
      SessionID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      TrainerID INTEGER NOT NULL,
      SessionDate TEXT NOT NULL,
      SessionTime TEXT NOT NULL,
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS ClassEnrollment (
      EnrollmentID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      ClassID INTEGER NOT NULL,
      EnrollmentDate TEXT NOT NULL,
      UNIQUE (MemberID, ClassID),
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (ClassID) REFERENCES FitnessClass(ClassID)
  );
`);

const planCount = db.prepare("SELECT COUNT(*) AS count FROM Membership").get().count;
if (planCount === 0) {
  db.exec(`
    INSERT INTO Membership VALUES
    (1, 'Basic Monthly', 35, 1),
    (2, 'Standard Quarterly', 95, 3),
    (3, 'Pro Annual', 360, 12),
    (4, 'Student Pass', 25, 1),
    (5, 'VIP All-Access', 75, 1),
    (6, 'Weekend Warrior', 20, 1);

    INSERT INTO Employee VALUES
    (1, 'Marcus', 'Vance', 'mvance@luckyseven.com', '555-0101', '1990-04-12', 'Trainer'),
    (2, 'Elena', 'Rostova', 'erostova@luckyseven.com', '555-0102', '1992-08-23', 'Trainer'),
    (3, 'Devon', 'Brooks', 'dbrooks@luckyseven.com', '555-0103', '1988-11-05', 'Trainer'),
    (4, 'Maya', 'Lin', 'mlin@luckyseven.com', '555-0104', '1995-02-19', 'Trainer'),
    (5, 'Carlos', 'Gomez', 'cgomez@luckyseven.com', '555-0105', '1991-06-30', 'Trainer'),
    (6, 'Tasha', 'Jenkins', 'tjenkins@luckyseven.com', '555-0106', '1993-09-14', 'Trainer'),
    (7, 'Liam', 'OConnor', 'loconnor@luckyseven.com', '555-0107', '1998-01-10', 'Front Desk'),
    (8, 'Chloe', 'Bennett', 'cbennett@luckyseven.com', '555-0108', '1999-05-22', 'Front Desk'),
    (9, 'Samir', 'Patel', 'spatel@luckyseven.com', '555-0109', '1985-12-03', 'Manager'),
    (10, 'Hannah', 'Kim', 'hkim@luckyseven.com', '555-0110', '1996-07-17', 'Front Desk'),
    (11, 'Victor', 'Stone', 'vstone@luckyseven.com', '555-0111', '1982-03-28', 'Maintenance'),
    (12, 'Grace', 'Miller', 'gmiller@luckyseven.com', '555-0112', '1994-10-09', 'Maintenance');

    INSERT INTO Trainer VALUES
    (1, 'NASM-CPT', 'Strength & Conditioning'),
    (2, 'ACE-GFI', 'HIIT & Cardio'),
    (3, 'CSCS', 'Olympic Weightlifting'),
    (4, 'RYT-500', 'Yoga & Mobility'),
    (5, 'ISSA-CPT', 'Boxing & Endurance'),
    (6, 'NASM-PES', 'Athletic Performance');

    INSERT INTO Equipment VALUES
    (1, 11, 'Power Rack #1', '2024-01-15', 'Operational'),
    (2, 11, 'Concept2 Rower #1', '2024-02-10', 'Operational'),
    (3, 12, 'Treadmill Pro #3', '2023-11-20', 'Maintenance'),
    (4, 11, 'Dumbbells Set (5-100lb)', '2024-01-15', 'Operational'),
    (5, 12, 'Cable Crossover Machine', '2023-09-05', 'Operational'),
    (6, 12, 'Assault AirBike #2', '2024-03-12', 'Out of Order');

    INSERT INTO Member VALUES
    (1, 3, 'Jordan', 'Taylor', 'jordan.t@email.com', '555-0201', '1997-05-14', 'Active'),
    (2, 1, 'Alex', 'Rivera', 'alex.r@email.com', '555-0202', '2000-09-21', 'Active'),
    (3, 5, 'Morgan', 'Lee', 'morgan.l@email.com', '555-0203', '1994-03-11', 'Active'),
    (4, 2, 'Casey', 'Morgan', 'casey.m@email.com', '555-0204', '1998-12-30', 'Inactive'),
    (5, 4, 'Riley', 'Cooper', 'riley.c@email.com', '555-0205', '2003-07-08', 'Active'),
    (6, 5, 'Taylor', 'Reed', 'taylor.r@email.com', '555-0206', '1991-11-19', 'Suspended'),
    (7, 3, 'Jamie', 'Brooks', 'jamie.b@email.com', '555-0207', '1996-02-25', 'Active');

    INSERT INTO FitnessClass VALUES
    (1, 1, 'Morning Barbell Club', 'Mon 07:00', 'Room A', 12),
    (2, 2, 'Inferno HIIT', 'Tue 17:30', 'Studio 1', 20),
    (3, 4, 'Power Vinyasa Flow', 'Wed 18:00', 'Studio 2', 15),
    (4, 5, 'Heavy Bag Boxing', 'Thu 18:30', 'Turf Zone', 16),
    (5, 3, 'Olympic Lifting Tech', 'Fri 16:00', 'Room A', 10),
    (6, 6, 'Saturday Sweat Circuit', 'Sat 10:00', 'Turf Zone', 25);

    INSERT INTO TrainingSession VALUES
    (1, 1, 1, '2026-12-04', '09:00'),
    (2, 2, 2, '2026-12-04', '10:30'),
    (3, 3, 3, '2026-12-05', '14:00'),
    (4, 5, 4, '2026-12-05', '16:00'),
    (5, 7, 5, '2026-12-06', '11:00'),
    (6, 1, 6, '2026-12-07', '15:30');

    INSERT INTO ClassEnrollment VALUES
    (1, 1, 1, '2026-11-20'),
    (2, 2, 2, '2026-11-21'),
    (3, 3, 3, '2026-11-22'),
    (4, 5, 4, '2026-11-23'),
    (5, 7, 1, '2026-11-24'),
    (6, 3, 5, '2026-11-25');
  `);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/classes", (req, res) => {
  const rows = db.prepare(`
    SELECT fc.ClassID, fc.ClassName, fc.ScheduleTime, fc.RoomNumber, fc.MaxCapacity,
           e.FirstName || ' ' || e.LastName AS TrainerName,
           (SELECT COUNT(*) FROM ClassEnrollment ce WHERE ce.ClassID = fc.ClassID) AS EnrolledCount
    FROM FitnessClass fc
    JOIN Trainer t ON fc.TrainerID = t.EmployeeID
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/coaches", (req, res) => {
  const rows = db.prepare(`
    SELECT t.EmployeeID, e.FirstName, e.LastName, t.CertificationType, t.Specialization
    FROM Trainer t
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/employees", (req, res) => {
  const rows = db.prepare(`
    SELECT EmployeeID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, Role
    FROM Employee
    ORDER BY EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/memberships", (req, res) => {
  res.json(db.prepare(`SELECT * FROM Membership`).all());
});

app.get("/api/members", (req, res) => {
  const rows = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    ORDER BY m.MemberID DESC
  `).all();
  res.json(rows);
});

app.get("/api/equipment", (req, res) => {
  const rows = db.prepare(`
    SELECT eq.EquipmentID, eq.EquipmentName, eq.PurchaseDate, eq.Status,
           e.FirstName || ' ' || e.LastName AS Technician
    FROM Equipment eq
    JOIN Employee e ON eq.EmployeeID = e.EmployeeID
    ORDER BY eq.EquipmentID
  `).all();
  res.json(rows);
});

app.post("/api/equipment/status", (req, res) => {
  const { EquipmentID, Status } = req.body;
  try {
    db.prepare(`UPDATE Equipment SET Status = ? WHERE EquipmentID = ?`).run(Status, EquipmentID);
    res.json({ success: true, message: `Updated equipment #${EquipmentID} status to '${Status}'.` });
  } catch {
    res.status(400).json({ error: "Invalid equipment status." });
  }
});

app.post("/api/members", (req, res) => {
  const { FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipID } = req.body;
  if (!FirstName || !LastName || !Email || !PhoneNumber || !DateOfBirth || !MembershipID) {
    return res.status(400).json({ error: "All fields are required to create your account." });
  }
  try {
    const info = db.prepare(`
      INSERT INTO Member (MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipStatus)
      VALUES (?, ?, ?, ?, ?, ?, 'Active')
    `).run(MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth);

    const newMember = db.prepare(`
      SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
      FROM Member m
      JOIN Membership ms ON m.MembershipID = ms.MembershipID
      WHERE m.MemberID = ?
    `).get(info.lastInsertRowid);

    res.json({ success: true, member: newMember });
  } catch {
    res.status(400).json({ error: "Account Creation Failed: That email address is already registered." });
  }
});

app.post("/api/login", (req, res) => {
  const { Email } = req.body;
  const member = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE LOWER(m.Email) = LOWER(?)
  `).get(Email);

  if (!member) {
    return res.status(404).json({ error: "No account found with that email. Create a new account first!" });
  }
  res.json({ success: true, member });
});

app.post("/api/purchase", (req, res) => {
  const { MemberID, MembershipID } = req.body;
  const plan = db.prepare(`SELECT MembershipType, MonthlyFee FROM Membership WHERE MembershipID = ?`).get(MembershipID);
  if (!plan) return res.status(404).json({ error: "Selected membership plan not found." });

  db.prepare(`UPDATE Member SET MembershipID = ?, MembershipStatus = 'Active' WHERE MemberID = ?`).run(MembershipID, MemberID);

  const updated = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE m.MemberID = ?
  `).get(MemberID);

  res.json({
    success: true,
    member: updated,
    message: `Payment Approved ($${plan.MonthlyFee})! ${updated.FirstName} is now Active on the ${plan.MembershipType} plan.`
  });
});

app.post("/api/enroll", (req, res) => {
  const { MemberID, ClassID } = req.body;
  const member = db.prepare(`SELECT FirstName, LastName, MembershipStatus FROM Member WHERE MemberID = ?`).get(MemberID);
  if (!member) return res.status(404).json({ error: "Member not found." });

  if (member.MembershipStatus !== "Active") {
    return res.status(400).json({
      error: `Rule Violation: ${member.FirstName} ${member.LastName} is '${member.MembershipStatus}'. Only Active members can enroll.`
    });
  }

  const cls = db.prepare(`SELECT ClassName, MaxCapacity FROM FitnessClass WHERE ClassID = ?`).get(ClassID);
  const count = db.prepare(`SELECT COUNT(*) AS total FROM ClassEnrollment WHERE ClassID = ?`).get(ClassID).total;
  if (cls && count >= cls.MaxCapacity) {
    return res.status(400).json({ error: `Rule Violation: ${cls.ClassName} has reached max capacity (${cls.MaxCapacity}).` });
  }

  const today = new Date().toISOString().split("T")[0];
  try {
    db.prepare(`INSERT INTO ClassEnrollment (MemberID, ClassID, EnrollmentDate) VALUES (?, ?, ?)`).run(MemberID, ClassID, today);
    res.json({ success: true, message: `Success: Enrolled ${member.FirstName} ${member.LastName} into ${cls.ClassName}!` });
  } catch {
    res.status(400).json({ error: `Rule Violation: ${member.FirstName} ${member.LastName} is already enrolled in ${cls.ClassName}.` });
  }
});

app.listen(3000, () => {
  console.log("Lucky Seven Gym server running at http://localhost:3000");
});
const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const db = new Database(path.join(__dirname, "gym.db"));
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS Membership (
      MembershipID INTEGER PRIMARY KEY,
      MembershipType TEXT NOT NULL UNIQUE,
      MonthlyFee INTEGER NOT NULL CHECK (MonthlyFee > 0),
      Duration INTEGER NOT NULL CHECK (Duration > 0)
  );
  CREATE TABLE IF NOT EXISTS Employee (
      EmployeeID INTEGER PRIMARY KEY,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      Role TEXT NOT NULL CHECK (Role IN ('Trainer', 'Front Desk', 'Manager', 'Maintenance'))
  );
  CREATE TABLE IF NOT EXISTS Trainer (
      EmployeeID INTEGER PRIMARY KEY,
      CertificationType TEXT NOT NULL,
      Specialization TEXT NOT NULL,
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS Equipment (
      EquipmentID INTEGER PRIMARY KEY,
      EmployeeID INTEGER NOT NULL,
      EquipmentName TEXT NOT NULL,
      PurchaseDate TEXT NOT NULL,
      Status TEXT NOT NULL CHECK (Status IN ('Operational', 'Maintenance', 'Out of Order')),
      FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS Member (
      MemberID INTEGER PRIMARY KEY,
      MembershipID INTEGER NOT NULL,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT NOT NULL UNIQUE,
      PhoneNumber TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      MembershipStatus TEXT NOT NULL CHECK (MembershipStatus IN ('Active', 'Inactive', 'Suspended')),
      FOREIGN KEY (MembershipID) REFERENCES Membership(MembershipID)
  );
  CREATE TABLE IF NOT EXISTS FitnessClass (
      ClassID INTEGER PRIMARY KEY,
      TrainerID INTEGER NOT NULL,
      ClassName TEXT NOT NULL,
      ScheduleTime TEXT NOT NULL,
      RoomNumber TEXT NOT NULL,
      MaxCapacity INTEGER NOT NULL CHECK (MaxCapacity > 0),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS TrainingSession (
      SessionID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      TrainerID INTEGER NOT NULL,
      SessionDate TEXT NOT NULL,
      SessionTime TEXT NOT NULL,
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (TrainerID) REFERENCES Trainer(EmployeeID)
  );
  CREATE TABLE IF NOT EXISTS ClassEnrollment (
      EnrollmentID INTEGER PRIMARY KEY,
      MemberID INTEGER NOT NULL,
      ClassID INTEGER NOT NULL,
      EnrollmentDate TEXT NOT NULL,
      UNIQUE (MemberID, ClassID),
      FOREIGN KEY (MemberID) REFERENCES Member(MemberID),
      FOREIGN KEY (ClassID) REFERENCES FitnessClass(ClassID)
  );
`);

const planCount = db.prepare("SELECT COUNT(*) AS count FROM Membership").get().count;
if (planCount === 0) {
  db.exec(`
    INSERT INTO Membership VALUES
    (1, 'Basic Monthly', 35, 1),
    (2, 'Standard Quarterly', 95, 3),
    (3, 'Pro Annual', 360, 12),
    (4, 'Student Pass', 25, 1),
    (5, 'VIP All-Access', 75, 1),
    (6, 'Weekend Warrior', 20, 1);

    INSERT INTO Employee VALUES
    (1, 'Marcus', 'Vance', 'mvance@luckyseven.com', '555-0101', '1990-04-12', 'Trainer'),
    (2, 'Elena', 'Rostova', 'erostova@luckyseven.com', '555-0102', '1992-08-23', 'Trainer'),
    (3, 'Devon', 'Brooks', 'dbrooks@luckyseven.com', '555-0103', '1988-11-05', 'Trainer'),
    (4, 'Maya', 'Lin', 'mlin@luckyseven.com', '555-0104', '1995-02-19', 'Trainer'),
    (5, 'Carlos', 'Gomez', 'cgomez@luckyseven.com', '555-0105', '1991-06-30', 'Trainer'),
    (6, 'Tasha', 'Jenkins', 'tjenkins@luckyseven.com', '555-0106', '1993-09-14', 'Trainer'),
    (7, 'Liam', 'OConnor', 'loconnor@luckyseven.com', '555-0107', '1998-01-10', 'Front Desk'),
    (8, 'Chloe', 'Bennett', 'cbennett@luckyseven.com', '555-0108', '1999-05-22', 'Front Desk'),
    (9, 'Samir', 'Patel', 'spatel@luckyseven.com', '555-0109', '1985-12-03', 'Manager'),
    (10, 'Hannah', 'Kim', 'hkim@luckyseven.com', '555-0110', '1996-07-17', 'Front Desk'),
    (11, 'Victor', 'Stone', 'vstone@luckyseven.com', '555-0111', '1982-03-28', 'Maintenance'),
    (12, 'Grace', 'Miller', 'gmiller@luckyseven.com', '555-0112', '1994-10-09', 'Maintenance');

    INSERT INTO Trainer VALUES
    (1, 'NASM-CPT', 'Strength & Conditioning'),
    (2, 'ACE-GFI', 'HIIT & Cardio'),
    (3, 'CSCS', 'Olympic Weightlifting'),
    (4, 'RYT-500', 'Yoga & Mobility'),
    (5, 'ISSA-CPT', 'Boxing & Endurance'),
    (6, 'NASM-PES', 'Athletic Performance');

    INSERT INTO Equipment VALUES
    (1, 11, 'Power Rack #1', '2024-01-15', 'Operational'),
    (2, 11, 'Concept2 Rower #1', '2024-02-10', 'Operational'),
    (3, 12, 'Treadmill Pro #3', '2023-11-20', 'Maintenance'),
    (4, 11, 'Dumbbells Set (5-100lb)', '2024-01-15', 'Operational'),
    (5, 12, 'Cable Crossover Machine', '2023-09-05', 'Operational'),
    (6, 12, 'Assault AirBike #2', '2024-03-12', 'Out of Order');

    INSERT INTO Member VALUES
    (1, 3, 'Jordan', 'Taylor', 'jordan.t@email.com', '555-0201', '1997-05-14', 'Active'),
    (2, 1, 'Alex', 'Rivera', 'alex.r@email.com', '555-0202', '2000-09-21', 'Active'),
    (3, 5, 'Morgan', 'Lee', 'morgan.l@email.com', '555-0203', '1994-03-11', 'Active'),
    (4, 2, 'Casey', 'Morgan', 'casey.m@email.com', '555-0204', '1998-12-30', 'Inactive'),
    (5, 4, 'Riley', 'Cooper', 'riley.c@email.com', '555-0205', '2003-07-08', 'Active'),
    (6, 5, 'Taylor', 'Reed', 'taylor.r@email.com', '555-0206', '1991-11-19', 'Suspended'),
    (7, 3, 'Jamie', 'Brooks', 'jamie.b@email.com', '555-0207', '1996-02-25', 'Active');

    INSERT INTO FitnessClass VALUES
    (1, 1, 'Morning Barbell Club', 'Mon 07:00', 'Room A', 12),
    (2, 2, 'Inferno HIIT', 'Tue 17:30', 'Studio 1', 20),
    (3, 4, 'Power Vinyasa Flow', 'Wed 18:00', 'Studio 2', 15),
    (4, 5, 'Heavy Bag Boxing', 'Thu 18:30', 'Turf Zone', 16),
    (5, 3, 'Olympic Lifting Tech', 'Fri 16:00', 'Room A', 10),
    (6, 6, 'Saturday Sweat Circuit', 'Sat 10:00', 'Turf Zone', 25);

    INSERT INTO TrainingSession VALUES
    (1, 1, 1, '2026-12-04', '09:00'),
    (2, 2, 2, '2026-12-04', '10:30'),
    (3, 3, 3, '2026-12-05', '14:00'),
    (4, 5, 4, '2026-12-05', '16:00'),
    (5, 7, 5, '2026-12-06', '11:00'),
    (6, 1, 6, '2026-12-07', '15:30');

    INSERT INTO ClassEnrollment VALUES
    (1, 1, 1, '2026-11-20'),
    (2, 2, 2, '2026-11-21'),
    (3, 3, 3, '2026-11-22'),
    (4, 5, 4, '2026-11-23'),
    (5, 7, 1, '2026-11-24'),
    (6, 3, 5, '2026-11-25');
  `);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/classes", (req, res) => {
  const rows = db.prepare(`
    SELECT fc.ClassID, fc.ClassName, fc.ScheduleTime, fc.RoomNumber, fc.MaxCapacity,
           e.FirstName || ' ' || e.LastName AS TrainerName,
           (SELECT COUNT(*) FROM ClassEnrollment ce WHERE ce.ClassID = fc.ClassID) AS EnrolledCount
    FROM FitnessClass fc
    JOIN Trainer t ON fc.TrainerID = t.EmployeeID
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/coaches", (req, res) => {
  const rows = db.prepare(`
    SELECT t.EmployeeID, e.FirstName, e.LastName, t.CertificationType, t.Specialization
    FROM Trainer t
    JOIN Employee e ON t.EmployeeID = e.EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/employees", (req, res) => {
  const rows = db.prepare(`
    SELECT EmployeeID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, Role
    FROM Employee
    ORDER BY EmployeeID
  `).all();
  res.json(rows);
});

app.get("/api/memberships", (req, res) => {
  res.json(db.prepare(`SELECT * FROM Membership`).all());
});

app.get("/api/members", (req, res) => {
  const rows = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    ORDER BY m.MemberID DESC
  `).all();
  res.json(rows);
});

app.get("/api/equipment", (req, res) => {
  const rows = db.prepare(`
    SELECT eq.EquipmentID, eq.EquipmentName, eq.PurchaseDate, eq.Status,
           e.FirstName || ' ' || e.LastName AS Technician
    FROM Equipment eq
    JOIN Employee e ON eq.EmployeeID = e.EmployeeID
    ORDER BY eq.EquipmentID
  `).all();
  res.json(rows);
});

app.post("/api/equipment/status", (req, res) => {
  const { EquipmentID, Status } = req.body;
  try {
    db.prepare(`UPDATE Equipment SET Status = ? WHERE EquipmentID = ?`).run(Status, EquipmentID);
    res.json({ success: true, message: `Updated equipment #${EquipmentID} status to '${Status}'.` });
  } catch {
    res.status(400).json({ error: "Invalid equipment status." });
  }
});

app.post("/api/members", (req, res) => {
  const { FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipID } = req.body;
  if (!FirstName || !LastName || !Email || !PhoneNumber || !DateOfBirth || !MembershipID) {
    return res.status(400).json({ error: "All fields are required to create your account." });
  }
  try {
    const info = db.prepare(`
      INSERT INTO Member (MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth, MembershipStatus)
      VALUES (?, ?, ?, ?, ?, ?, 'Active')
    `).run(MembershipID, FirstName, LastName, Email, PhoneNumber, DateOfBirth);

    const newMember = db.prepare(`
      SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
      FROM Member m
      JOIN Membership ms ON m.MembershipID = ms.MembershipID
      WHERE m.MemberID = ?
    `).get(info.lastInsertRowid);

    res.json({ success: true, member: newMember });
  } catch {
    res.status(400).json({ error: "Account Creation Failed: That email address is already registered." });
  }
});

app.post("/api/login", (req, res) => {
  const { Email } = req.body;
  const member = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE LOWER(m.Email) = LOWER(?)
  `).get(Email);

  if (!member) {
    return res.status(404).json({ error: "No account found with that email. Create a new account first!" });
  }
  res.json({ success: true, member });
});

app.post("/api/purchase", (req, res) => {
  const { MemberID, MembershipID } = req.body;
  const plan = db.prepare(`SELECT MembershipType, MonthlyFee FROM Membership WHERE MembershipID = ?`).get(MembershipID);
  if (!plan) return res.status(404).json({ error: "Selected membership plan not found." });

  db.prepare(`UPDATE Member SET MembershipID = ?, MembershipStatus = 'Active' WHERE MemberID = ?`).run(MembershipID, MemberID);

  const updated = db.prepare(`
    SELECT m.MemberID, m.FirstName, m.LastName, m.Email, m.MembershipStatus, ms.MembershipType, ms.MonthlyFee
    FROM Member m
    JOIN Membership ms ON m.MembershipID = ms.MembershipID
    WHERE m.MemberID = ?
  `).get(MemberID);

  res.json({
    success: true,
    member: updated,
    message: `Payment Approved ($${plan.MonthlyFee})! ${updated.FirstName} is now Active on the ${plan.MembershipType} plan.`
  });
});

app.post("/api/enroll", (req, res) => {
  const { MemberID, ClassID } = req.body;
  const member = db.prepare(`SELECT FirstName, LastName, MembershipStatus FROM Member WHERE MemberID = ?`).get(MemberID);
  if (!member) return res.status(404).json({ error: "Member not found." });

  if (member.MembershipStatus !== "Active") {
    return res.status(400).json({
      error: `Rule Violation: ${member.FirstName} ${member.LastName} is '${member.MembershipStatus}'. Only Active members can enroll.`
    });
  }

  const cls = db.prepare(`SELECT ClassName, MaxCapacity FROM FitnessClass WHERE ClassID = ?`).get(ClassID);
  const count = db.prepare(`SELECT COUNT(*) AS total FROM ClassEnrollment WHERE ClassID = ?`).get(ClassID).total;
  if (cls && count >= cls.MaxCapacity) {
    return res.status(400).json({ error: `Rule Violation: ${cls.ClassName} has reached max capacity (${cls.MaxCapacity}).` });
  }

  const today = new Date().toISOString().split("T")[0];
  try {
    db.prepare(`INSERT INTO ClassEnrollment (MemberID, ClassID, EnrollmentDate) VALUES (?, ?, ?)`).run(MemberID, ClassID, today);
    res.json({ success: true, message: `Success: Enrolled ${member.FirstName} ${member.LastName} into ${cls.ClassName}!` });
  } catch {
    res.status(400).json({ error: `Rule Violation: ${member.FirstName} ${member.LastName} is already enrolled in ${cls.ClassName}.` });
  }
});

app.listen(3000, () => {
  console.log("Lucky Seven Gym server running at http://localhost:3000");
});
