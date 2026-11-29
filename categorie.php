<?php
declare(strict_types=1);
// Old address of the category pages (categorie.php?c=1): each category now has its own page,
// e.g. c1-gerer-le-patrimoine-informatique.php. Kept only to redirect old links.
require_once __DIR__ . '/php/bootstrap.php';
require_once __DIR__ . '/php/portfolio-data.php';

$n = (int) ($_GET['c'] ?? 1);
if ($n < 1 || $n > count($synthCompetences)) {
    $n = 1;
}
header('Location: ' . category_url($n), true, 301);
exit;
