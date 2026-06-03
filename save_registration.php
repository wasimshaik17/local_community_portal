<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'db.php';

$conn->query("
CREATE TABLE IF NOT EXISTS registrations (
    id BIGINT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(20),
    event_type VARCHAR(120) NOT NULL,
    event_date DATE,
    message TEXT,
    created_at DATETIME NOT NULL
)
");

$full_name = trim($_POST['full_name'] ?? $_POST['fullName'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$event_type = trim($_POST['event_name'] ?? $_POST['eventType'] ?? '');
$event_date = trim($_POST['event_date'] ?? $_POST['eventDate'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($full_name === '' || $email === '' || $event_type === '') {
    http_response_code(400);
    die("Full name, email and event are required");
}

$id = (int) round(microtime(true) * 1000);
$event_date = $event_date === '' ? null : $event_date;
$created_at = date('Y-m-d H:i:s');

$stmt = $conn->prepare("
INSERT INTO registrations
(id, full_name, email, phone, event_type, event_date, message, created_at)
VALUES
(?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    "isssssss",
    $id,
    $full_name,
    $email,
    $phone,
    $event_type,
    $event_date,
    $message,
    $created_at
);

if($stmt->execute()){
    echo "Registration Successful";
} else {
    echo "Error: " . $stmt->error;
}

$stmt->close();
$conn->close();

?>
