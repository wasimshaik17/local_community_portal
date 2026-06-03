<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'db.php';

$name = $_POST['name'];
$phone = $_POST['phone'];
$rating = $_POST['rating'];
$feedback = $_POST['feedback'];

$sql = "INSERT INTO Feedback
(name, phone, rating, feedback)
VALUES
('$name', '$phone', '$rating', '$feedback')";

if($conn->query($sql) === TRUE){
    echo "Feedback Submitted Successfully";
} else {
    echo "Error: " . $conn->error;
}

$conn->close();

?>