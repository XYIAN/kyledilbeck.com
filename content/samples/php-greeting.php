<?php
$hour = (int) date('G');

$greeting = match (true) {
    $hour < 12 => 'Good morning',
    $hour < 18 => 'Good afternoon',
    default => 'Good evening',
};

echo "<p>{$greeting}, and welcome to the library.</p>", PHP_EOL;
