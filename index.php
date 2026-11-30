<?php
/* Fallback for anything outside the Boreal pages (new posts, custom pages). Uses the same look. */
if (!defined('ABSPATH')) exit;
$title = wp_get_document_title();
?><!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><?php wp_head(); ?><link rel="stylesheet" href="<?php echo esc_url(home_url('/css/style.css')); ?>"></head>
<body><div style="max-width:760px;margin:0 auto;padding:7rem 1.2rem 4rem;font-family:system-ui,sans-serif;color:#06231a">
<p><a href="<?php echo esc_url(home_url('/')); ?>">&larr; Boreal Cannabis Co.</a></p>
<?php if (have_posts()) : while (have_posts()) : the_post(); ?>
<h1><?php the_title(); ?></h1><div><?php the_content(); ?></div>
<?php endwhile; else : ?><h1>Page not found</h1><p>Sorry, we could not find that page.</p><p><a href="<?php echo esc_url(home_url('/shop.html')); ?>">Back to the shop</a></p><?php endif; ?>
</div><?php wp_footer(); ?></body></html>
