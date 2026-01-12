-- Database: lab_booking_system

-- Tabel Users
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'dosen', 'mahasiswa') NOT NULL,
    nim VARCHAR(20) NULL,
    nip VARCHAR(20) NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Labs
CREATE TABLE labs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    capacity INT NOT NULL,
    facilities TEXT,
    description TEXT,
    location VARCHAR(100),
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Bookings
CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    lab_id INT NOT NULL,
    user_id INT NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    purpose TEXT NOT NULL,
    participants INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled') DEFAULT 'pending',
    notes TEXT,
    approved_by INT NULL,
    approved_at TIMESTAMP NULL,
    rejection_reason TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (lab_id) REFERENCES labs(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel Notifications
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    booking_id INT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- Tabel Activity Logs
CREATE TABLE activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INT NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index untuk performa
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_lab ON bookings(lab_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);

-- Insert data admin default
INSERT INTO users (username, password, name, role, email) VALUES
('admin', '$2b$10$YourHashedPasswordHere', 'Administrator', 'admin', 'admin@university.edu');

-- Insert data lab contoh
INSERT INTO labs (name, code, capacity, facilities, location) VALUES
('Lab Komputer 1', 'LAB-K1', 40, 'PC (40 unit), Projector, AC, Whiteboard', 'Gedung A Lt. 2'),
('Lab Komputer 2', 'LAB-K2', 35, 'PC (35 unit), Projector, AC, Whiteboard', 'Gedung A Lt. 3'),
('Lab Multimedia', 'LAB-MM', 30, 'PC (30 unit), Audio System, Projector, AC', 'Gedung B Lt. 1'),
('Lab Jaringan', 'LAB-NET', 25, 'Server (5 unit), Switch, PC (25 unit), AC', 'Gedung B Lt. 2'),
('Lab Basis Data', 'LAB-DB', 30, 'PC (30 unit), Server Database, Projector', 'Gedung A Lt. 4');

-- View untuk laporan peminjaman
CREATE VIEW booking_report AS
SELECT 
    b.id,
    b.booking_date,
    b.start_time,
    b.end_time,
    b.status,
    l.name AS lab_name,
    l.code AS lab_code,
    u.name AS user_name,
    u.role AS user_role,
    b.purpose,
    b.participants,
    b.created_at,
    CONCAT(u.name, ' (', u.role, ')') AS peminjam
FROM bookings b
JOIN labs l ON b.lab_id = l.id
JOIN users u ON b.user_id = u.id;

-- Stored procedure untuk check ketersediaan lab
DELIMITER //
CREATE PROCEDURE check_lab_availability(
    IN p_lab_id INT,
    IN p_date DATE,
    IN p_start_time TIME,
    IN p_end_time TIME,
    IN p_exclude_booking_id INT
)
BEGIN
    SELECT COUNT(*) AS conflict_count
    FROM bookings
    WHERE lab_id = p_lab_id
    AND booking_date = p_date
    AND status IN ('pending', 'approved')
    AND (id != p_exclude_booking_id OR p_exclude_booking_id IS NULL)
    AND (
        (start_time < p_end_time AND end_time > p_start_time)
    );
END //
DELIMITER ;

-- Trigger untuk membuat notifikasi otomatis
DELIMITER //
CREATE TRIGGER after_booking_status_update
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status THEN
        IF NEW.status = 'approved' THEN
            INSERT INTO notifications (user_id, booking_id, title, message)
            VALUES (
                NEW.user_id,
                NEW.id,
                'Peminjaman Disetujui',
                CONCAT('Peminjaman lab Anda pada tanggal ', NEW.booking_date, ' telah disetujui.')
            );
        ELSEIF NEW.status = 'rejected' THEN
            INSERT INTO notifications (user_id, booking_id, title, message)
            VALUES (
                NEW.user_id,
                NEW.id,
                'Peminjaman Ditolak',
                CONCAT('Peminjaman lab Anda pada tanggal ', NEW.booking_date, ' ditolak. Alasan: ', COALESCE(NEW.rejection_reason, 'Tidak ada alasan'))
            );
        END IF;
    END IF;
END //
DELIMITER ;

-- Trigger untuk log aktivitas
DELIMITER //
CREATE TRIGGER after_booking_insert
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
    INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
    VALUES (
        NEW.user_id,
        'CREATE',
        'booking',
        NEW.id,
        CONCAT('Membuat peminjaman lab untuk tanggal ', NEW.booking_date)
    );
END //
DELIMITER ;