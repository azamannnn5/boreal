<?php
if (!defined('ABSPATH')) exit;
$page = boreal_current_page();
$v = BOREAL_VER;
?><!doctype html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<?php wp_head(); ?>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Ccircle cx='40' cy='40' r='38' fill='%230c2419'/%3E%3Cpath d='M40 14 L52 34 H45 L56 50 H47 L58 64 H22 L33 50 H24 L35 34 H28Z' fill='%23f4ecd8'/%3E%3C/svg%3E">
<link rel="stylesheet" href="<?php echo esc_url(home_url('/css/style.css')); ?>?v=<?php echo esc_attr($v); ?>">
</head>
<body data-page="<?php echo esc_attr($page); ?>"><div id="app"></div>
<script src="<?php echo esc_url(home_url('/js/data.js')); ?>?v=<?php echo esc_attr(boreal_data_version()); ?>"></script>
<script src="<?php echo esc_url(home_url('/js/art.js')); ?>?v=<?php echo esc_attr($v); ?>"></script>
<script src="<?php echo esc_url(home_url('/js/app.js')); ?>?v=<?php echo esc_attr($v); ?>"></script>
<?php wp_footer(); ?></body></html>
