-- E-Cycle Idempotent Demonstration Seed Data
-- Bengaluru (Karnataka, India) Realistic Data Set

USE ecycle_db;

-- 1. Waste Categories (7 Standard Categories)
INSERT INTO waste_categories (id, name, description, icon, is_active) VALUES
(1, 'Computing Equipment', 'Laptops, desktops, monitors, keyboards, mice, docking stations, and external peripherals.', 'Laptop', 1),
(2, 'Mobile Devices', 'Smartphones, feature phones, tablets, e-readers, and handheld communication electronics.', 'Smartphone', 1),
(3, 'Batteries', 'Lithium-ion batteries, power banks, NiMH rechargeable packs, and UPS battery cells.', 'BatteryCharging', 1),
(4, 'Accessories', 'Chargers, USB cables, high-voltage adapters, earphones, headphones, and connectors.', 'Headphones', 1),
(5, 'Entertainment Electronics', 'Televisions, soundbars, gaming consoles, speakers, and remote controllers.', 'Tv', 1),
(6, 'Home Appliances', 'Microwaves, electronic water purifiers, induction cooktops, and smart home appliances.', 'Refrigerator', 1),
(7, 'Electronic Components', 'Circuit boards (PCBs), RAM sticks, hard disk drives (HDDs), SSDs, and discrete semiconductors.', 'Cpu', 1)
ON DUPLICATE KEY UPDATE
    description = VALUES(description),
    icon = VALUES(icon),
    is_active = VALUES(is_active);

-- Password for all seed accounts: Password123!
-- Hash: $2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq

-- 2. Users (Admin, 5 General Users, 5 Recyclers)
INSERT INTO users (id, username, password_hash, role, is_active) VALUES
-- Admin
(1, 'admin_priya', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'admin', 1),

-- General Users
(2, 'arjun_sharma', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'user', 1),
(3, 'kavya_nair', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'user', 1),
(4, 'rohit_verma', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'user', 1),
(5, 'ananya_rao', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'user', 1),
(6, 'vikram_patel', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'user', 1),

-- Recyclers
(7, 'eco_recyclers_blr', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'recycler', 1),
(8, 'green_tech_solutions', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'recycler', 1),
(9, 'bengaluru_refurb_hub', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'recycler', 1),
(10, 'clean_earth_ngo', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'recycler', 1),
(11, 'sahara_e_waste', '$2a$10$a1iu730lQ0pqum083N.xw.L.FrCm4ZeUmq6R.U/nsyszilxGrAqCq', 'recycler', 1)
ON DUPLICATE KEY UPDATE
    password_hash = VALUES(password_hash),
    role = VALUES(role),
    is_active = VALUES(is_active);

-- 3. User Profiles
INSERT INTO user_profiles (id, user_id, full_name, phone, email, address, city, locality, pincode, profile_image) VALUES
(1, 1, 'Priya Sunder (Admin)', '+91 98450 11223', 'priya.admin@ecycle.internal', 'E-Cycle HQ, 100 Feet Road', 'Bengaluru', 'Indiranagar', '560038', NULL),
(2, 2, 'Arjun Sharma', '+91 98860 34521', 'arjun.sharma@example.in', '#42, 4th Cross, 12th Main', 'Bengaluru', 'Indiranagar', '560038', NULL),
(3, 3, 'Kavya Nair', '+91 99001 88762', 'kavya.nair@example.in', '#158, 7th Block, Kanakapura Road', 'Bengaluru', 'Jayanagar', '560082', NULL),
(4, 4, 'Rohit Verma', '+91 97422 55431', 'rohit.v@example.in', 'A-304, Palm Meadows, Varthur Road', 'Bengaluru', 'Whitefield', '560066', NULL),
(5, 5, 'Ananya Rao', '+91 96112 44329', 'ananya.rao@example.in', '#89, 2nd Main, Chord Road', 'Bengaluru', 'Vijayanagar', '560040', NULL),
(6, 6, 'Vikram Patel', '+91 94480 77123', 'vikram.p@example.in', '#12, 8th Cross, Margosa Road', 'Bengaluru', 'Malleshwaram', '560003', NULL)
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    phone = VALUES(phone),
    email = VALUES(email),
    address = VALUES(address),
    city = VALUES(city),
    locality = VALUES(locality),
    pincode = VALUES(pincode);

-- 4. Recycler Profiles
-- Note: Transparent account status as required: Registered Recycler, Active Listing, Verification Not Implemented
INSERT INTO recycler_profiles (id, user_id, business_name, contact_person, phone, email, recycler_type, description, address, city, locality, pincode, supports_pickup, supports_dropoff, profile_image, account_status) VALUES
(1, 7, 'EcoRecycle Solutions Bengaluru', 'Ramesh Krishnan', '+91 80 2521 8899', 'contact@ecorecycleblr.in', 'Authorized recycling company', 'Specialized in dismantling IT infrastructure, computing peripherals, and commercial electronics with zero-landfill policy. Registered on platform for community disposal drives.', 'Plot 14B, KIADB Industrial Area, Phase 2, Hoodi', 'Bengaluru', 'Whitefield', '560066', 1, 1, NULL, 'Active Listing'),

(2, 8, 'GreenTech E-Waste Hub', 'Srinivas Murthy', '+91 80 2656 4432', 'hello@greentechhub.in', 'Local collection centre', 'Neighbourhood drop-off hub and scheduled door-to-door collection for household batteries, small devices, and home appliances.', '#210, 9th Main, 4th Block', 'Bengaluru', 'Jayanagar', '560011', 1, 1, NULL, 'Active Listing'),

(3, 9, 'Bengaluru Refurb & Repair Collective', 'Syed Farhan', '+91 98440 99882', 'farhan@blrrefurb.org', 'Electronic repair and refurbishment', 'Focuses on circular electronics. We salvage working components from laptops, smartphones, and displays to provide refurbished computers for government schools.', '#77, CMH Road, Near Metro Station', 'Bengaluru', 'Indiranagar', '560038', 1, 1, NULL, 'Registered Recycler'),

(4, 10, 'Clean Earth Foundation (E-Waste Drive)', 'Sunita Hegde', '+91 99882 11004', 'campaigns@cleanearthkarnataka.org', 'NGO & e-waste drive', 'Citizen-led NGO organizing monthly residential e-waste collection kiosks, battery drop-boxes, and consumer awareness workshops across residential societies.', '#5, 11th Cross, Swimming Pool Road', 'Bengaluru', 'Malleshwaram', '560003', 0, 1, NULL, 'Active Listing'),

(5, 11, 'Sahara Electronic Recovery Works', 'Manjunath Gowda', '+91 80 2340 7711', 'support@saharaewaste.in', 'Local collection centre', 'Equipped with dedicated battery storage boxes and hazardous component containment for old cathode ray tubes, microwaves, and power supplies.', '#104, West of Chord Road, 1st Stage', 'Bengaluru', 'Vijayanagar', '560010', 1, 1, NULL, 'Profile Submitted')
ON DUPLICATE KEY UPDATE
    business_name = VALUES(business_name),
    contact_person = VALUES(contact_person),
    phone = VALUES(phone),
    email = VALUES(email),
    recycler_type = VALUES(recycler_type),
    description = VALUES(description),
    address = VALUES(address),
    city = VALUES(city),
    locality = VALUES(locality),
    pincode = VALUES(pincode),
    supports_pickup = VALUES(supports_pickup),
    supports_dropoff = VALUES(supports_dropoff),
    account_status = VALUES(account_status);

-- 5. Recycler Supported Categories
INSERT INTO recycler_categories (recycler_id, waste_category_id) VALUES
-- EcoRecycle Solutions: Computing, Mobile, Accessories, Components
(1, 1), (1, 2), (1, 4), (1, 7),
-- GreenTech Hub: All except heavy home appliances
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5),
-- Bengaluru Refurb: Computing, Mobile, Accessories
(3, 1), (3, 2), (3, 4), (3, 7),
-- Clean Earth NGO: Batteries, Mobile, Accessories
(4, 2), (4, 3), (4, 4),
-- Sahara Recovery: Home appliances, Entertainment, Computing, Batteries
(5, 1), (5, 3), (5, 5), (5, 6)
ON DUPLICATE KEY UPDATE recycler_id = VALUES(recycler_id);

-- 6. Achievements Definitions
INSERT INTO achievements (id, name, description, points_required, icon) VALUES
(1, 'First Recycler', 'Completed your very first electronic waste recycling disposal.', 50, 'Sparkles'),
(2, 'Responsible Citizen', 'Successfully recycled 3 or more electronic items through verified partners.', 150, 'ShieldCheck'),
(3, 'E-Waste Champion', 'Accumulated 250+ reward points contributing to responsible circular economy.', 250, 'Award'),
(4, 'Sustainability Enthusiast', 'Disposed of hazardous electronic components (batteries, circuit boards) safely.', 100, 'Leaf'),
(5, 'Recycling Regular', 'Maintained recurring e-waste disposal across multiple quarters.', 300, 'Repeat')
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description),
    points_required = VALUES(points_required),
    icon = VALUES(icon);

-- 7. Waste Items (Demo Submissions from Users)
INSERT INTO waste_items (id, user_id, category_id, item_name, description, quantity, estimated_weight, condition_type, image_path, classification_method, city, locality, pincode) VALUES
(1, 2, 1, 'Dell Inspiron 15 (2016)', 'Old laptop with swollen battery, non-functional motherboard. Hard disk removed.', 1, 2.20, 'dead_damaged', NULL, 'manual', 'Bengaluru', 'Indiranagar', '560038'),
(2, 2, 3, 'Anker 10000mAh Power Bank & 4 Phone Batteries', 'Bulging lithium-polymer power bank and 4 retired Samsung replacement cells.', 5, 0.45, 'dead_damaged', NULL, 'manual', 'Bengaluru', 'Indiranagar', '560038'),
(3, 3, 2, 'OnePlus 6 & Redmi Note 5 Pro', 'Two old smartphones. One has broken display glass; the other powers on but bootloops.', 2, 0.38, 'repairable', NULL, 'manual', 'Bengaluru', 'Jayanagar', '560082'),
(4, 3, 4, 'Assorted Chargers & HDMI Cables Box', 'Tangled box of proprietary phone chargers, frayed micro-USB and faulty VGA cables.', 12, 1.80, 'dead_damaged', NULL, 'manual', 'Bengaluru', 'Jayanagar', '560082'),
(5, 4, 5, 'Samsung 32-inch LCD TV (2012 model)', 'Old LCD TV with flickering backlight. Outer casing and stand intact.', 1, 9.50, 'repairable', NULL, 'manual', 'Bengaluru', 'Whitefield', '560066'),
(6, 4, 1, 'HP LaserJet P1102 Printer', 'Paper feeder mechanism broken and toner cartridge empty.', 1, 5.20, 'dead_damaged', NULL, 'manual', 'Bengaluru', 'Whitefield', '560066'),
(7, 5, 6, 'LG Convection Microwave Oven', 'Magnetron failure, does not heat. Heavy appliance needs doorstep pickup.', 1, 14.50, 'dead_damaged', NULL, 'manual', 'Bengaluru', 'Vijayanagar', '560040'),
(8, 6, 7, 'Desktop PC Motherboard & 3 RAM Sticks', 'Gigabyte DDR3 motherboard and faulty DDR3 RAM sticks.', 4, 0.90, 'broken_parts', NULL, 'manual', 'Bengaluru', 'Malleshwaram', '560003')
ON DUPLICATE KEY UPDATE
    item_name = VALUES(item_name),
    description = VALUES(description),
    quantity = VALUES(quantity),
    estimated_weight = VALUES(estimated_weight),
    condition_type = VALUES(condition_type);

-- 8. Disposal Requests (Different Statuses to Demonstrate Full Lifecycle)
INSERT INTO disposal_requests (id, user_id, recycler_id, waste_item_id, disposal_method, pickup_address, preferred_date, preferred_time, additional_instructions, status) VALUES
-- Completed recycling requests
(1, 2, 1, 1, 'pickup', '#42, 4th Cross, 12th Main, Indiranagar', '2026-11-20', '10:00 AM - 12:00 PM', 'Please call before coming. Device is boxed.', 'Completed'),
(2, 3, 2, 3, 'drop_off', NULL, '2026-11-22', '03:00 PM - 05:00 PM', 'Will drop off at Jayanagar centre on Saturday.', 'Completed'),

-- Active in-progress requests
(3, 2, 2, 2, 'drop_off', NULL, '2026-12-02', '11:00 AM - 01:00 PM', 'Lithium batteries wrapped in paper for safety.', 'Accepted'),
(4, 4, 1, 5, 'pickup', 'A-304, Palm Meadows, Varthur Road, Whitefield', '2026-12-03', '02:00 PM - 04:00 PM', 'Heavy TV, lift is available in apartment tower.', 'Scheduled'),
(5, 5, 5, 7, 'pickup', '#89, 2nd Main, Chord Road, Vijayanagar', '2026-11-29', '11:00 AM - 01:00 PM', 'Ground floor house, microwave ready for collection.', 'Received'),

-- Pending request awaiting recycler response
(6, 6, 1, 8, 'pickup', '#12, 8th Cross, Margosa Road, Malleshwaram', '2026-12-05', '04:00 PM - 06:00 PM', 'Circuit boards in electrostatic anti-static bag.', 'Pending'),

-- Cancelled / Rejected requests
(7, 3, 2, 4, 'drop_off', NULL, '2026-11-25', '10:00 AM - 12:00 PM', 'User postponed disposal drive.', 'Cancelled')
ON DUPLICATE KEY UPDATE
    status = VALUES(status),
    preferred_date = VALUES(preferred_date),
    preferred_time = VALUES(preferred_time);

-- 9. Recycling Records (Only for requests that reached 'Completed' status!)
-- Recorded with actual weighed values in kg
INSERT INTO recycling_records (id, disposal_request_id, recycler_id, actual_weight, processing_date, processing_notes, processing_status) VALUES
(1, 1, 1, 2.35, '2026-11-21', 'Disassembled Dell laptop chassis, recovered copper heatsink (120g), aluminum casing (450g), PCB sent for hydrometallurgical gold/silver refining.', 'fully_recycled'),
(2, 2, 2, 0.42, '2026-11-23', 'Smartphones dismantled. Displays separated for glass recovery, Li-ion pouch batteries secured for black mass recovery.', 'materials_recovered')
ON DUPLICATE KEY UPDATE
    actual_weight = VALUES(actual_weight),
    processing_notes = VALUES(processing_notes),
    processing_status = VALUES(processing_status);

-- 10. Reward Transactions (Points granted ONLY for completed requests #1 and #2)
INSERT INTO reward_transactions (id, user_id, disposal_request_id, points, transaction_type, created_at) VALUES
(1, 2, 1, 50, 'recycling_completion', '2026-11-21 16:30:00'),
(2, 3, 2, 50, 'recycling_completion', '2026-11-23 18:00:00')
ON DUPLICATE KEY UPDATE points = VALUES(points);

-- 11. User Achievements
INSERT INTO user_achievements (user_id, achievement_id, earned_at) VALUES
(2, 1, '2026-11-21 16:30:00'),
(3, 1, '2026-11-23 18:00:00')
ON DUPLICATE KEY UPDATE earned_at = VALUES(earned_at);

-- 12. In-App Notifications
INSERT INTO notifications (id, user_id, title, message, is_read, created_at) VALUES
(1, 2, 'Disposal Request Completed', 'Your request #1 for Dell Inspiron 15 has been fully processed by EcoRecycle Solutions. You earned 50 EcoPoints!', 1, '2026-11-21 16:31:00'),
(2, 2, 'Achievement Unlocked: First Recycler!', 'Congratulations on completing your first responsible electronic waste disposal.', 1, '2026-11-21 16:31:05'),
(3, 2, 'Request Accepted', 'GreenTech E-Waste Hub accepted your drop-off request #3 for Batteries. Ready for drop-off on Dec 02.', 0, '2026-11-30 09:15:00'),
(4, 7, 'New Disposal Request Received', 'User Vikram Patel submitted a new pickup request #6 for Computing circuit boards.', 0, '2026-11-30 14:00:00'),
(5, 3, 'Disposal Request Completed', 'Your smartphones request #2 has been completed. 50 EcoPoints added to your balance.', 1, '2026-11-23 18:01:00')
ON DUPLICATE KEY UPDATE is_read = VALUES(is_read);

-- 13. Complaints / Feedback (Realistic demo cases)
INSERT INTO complaints (id, user_id, recycler_id, disposal_request_id, subject, description, status) VALUES
(1, 4, 1, 4, 'Clarification on heavy television pickup timing', 'Requesting recycler agent to confirm whether two handlers will arrive for the heavy 32-inch television.', 'Under Review'),
(2, 5, 5, 5, 'Pickup agent arrived on time and was very courteous', 'Feedback: Sahara Recovery team followed safety precautions while loading the broken microwave oven.', 'Resolved')
ON DUPLICATE KEY UPDATE status = VALUES(status);
