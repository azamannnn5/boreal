<?php
/**
 * Boreal theme. Serves the original Boreal storefront (HTML shell, CSS, JS, images) and feeds it
 * product data from WooCommerce. No design is rebuilt in WordPress: the original files are kept as is.
 */
if (!defined('ABSPATH')) exit;

define('BOREAL_VER', '1.0.4');
define('BOREAL_DIR', get_template_directory());

/* Pages that exist as real WordPress Pages (so an SEO plugin can attach to them) */
function boreal_page_slugs() { return array('about', 'contact', 'blog', 'stores', 'privacy', 'terms'); }
function boreal_page_titles() {
    return array('home' => 'Boreal Cannabis Co. | Pre-rolls, vapes and flower', 'about' => 'Our Story', 'contact' => 'Contact', 'blog' => 'Journal', 'stores' => 'Where to Buy', 'privacy' => 'Privacy Policy', 'terms' => 'Terms and Conditions');
}
function boreal_page_descriptions() {
    return array(
        'home' => 'Boreal Cannabis Co. makes small batch pre-rolls, vapes and dried flower, slow cured and packed fresh.',
        'shop' => 'Shop pre-rolls, infused pre-rolls, vapes and dried flower from Boreal Cannabis Co.',
        'about' => 'The story behind Boreal Cannabis Co.',
        'contact' => 'Questions, feedback or a hello from the trail.',
        'blog' => 'Notes on growing, curing and getting the most from your Boreal products.',
        'stores' => 'Find a licensed retailer that carries Boreal.',
    );
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('woocommerce');
});
add_filter('show_admin_bar', '__return_false');

/* ---------- Static files and product data ---------- */
add_action('init', 'boreal_serve_asset', 30);
function boreal_serve_asset() {
    $uri = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH);
    if (!$uri || !preg_match('#^/(css|js|images|fonts)/([A-Za-z0-9._-]+)$#', $uri, $m)) return;
    $file = BOREAL_DIR . '/' . $m[1] . '/' . $m[2];
    if (!is_file($file)) return;
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $types = array('css' => 'text/css; charset=utf-8', 'js' => 'application/javascript; charset=utf-8', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml', 'woff2' => 'font/woff2', 'woff' => 'font/woff');
    if (!isset($types[$ext])) return;
    while (ob_get_level()) ob_end_clean();
    nocache_headers();
    header_remove('Pragma');
    header('Content-Type: ' . $types[$ext]);
    header('X-Content-Type-Options: nosniff');
    if ($m[1] === 'js' && $m[2] === 'data.js') {
        header('Cache-Control: public, max-age=60');
        echo 'window.__P=' . wp_json_encode(boreal_products()) . ';window.__S=' . wp_json_encode(array('rest' => esc_url_raw(rest_url()), 'email' => boreal_store_email(), 'ship' => (function_exists('boreal_cfg') ? boreal_cfg() : array('free' => 300, 'rate' => 9.99, 'tax' => 13)))) . ";\n";
        readfile($file);
        exit;
    }
    header('Cache-Control: public, max-age=2592000');
    header('Last-Modified: ' . gmdate('D, d M Y H:i:s', filemtime($file)) . ' GMT');
    header('Content-Length: ' . filesize($file));
    readfile($file);
    exit;
}

if (!function_exists('boreal_store_email')) {
    function boreal_store_email() {
        $e = get_option('boreal_store_email');
        return $e ? $e : get_option('admin_email');
    }
}
function boreal_data_version() { return (string) get_option('boreal_data_version', '1'); }

/* WooCommerce products -> the data shape the original JavaScript expects */
function boreal_products() {
    $cached = get_transient('boreal_products_v1');
    if (is_array($cached)) return $cached;
    $out = array();
    if (function_exists('wc_get_products')) {
        $items = wc_get_products(array('status' => 'publish', 'limit' => -1, 'orderby' => 'menu_order', 'order' => 'ASC', 'return' => 'objects'));
        $i = 0;
        foreach ($items as $p) {
            $id = $p->get_id();
            $cats = wp_get_post_terms($id, 'product_cat', array('fields' => 'slugs'));
            $cats = array_values(array_diff((array) $cats, array('uncategorized')));
            $terps = get_post_meta($id, '_boreal_terps', true);
            $out[] = array(
                'id' => $p->get_slug(),
                'line' => (string) get_post_meta($id, '_boreal_line', true),
                'cat' => $cats ? $cats[0] : '',
                'name' => $p->get_name(),
                'type' => (string) get_post_meta($id, '_boreal_type', true),
                'thc' => (string) get_post_meta($id, '_boreal_thc', true),
                'terps' => array_values(array_filter(array_map('trim', explode(',', (string) $terps)))),
                'note' => (string) get_post_meta($id, '_boreal_note', true),
                'pack' => (string) get_post_meta($id, '_boreal_pack', true),
                'price' => (float) $p->get_price(),
                'idx' => $i++,
            );
        }
    }
    set_transient('boreal_products_v1', $out, 300);
    return $out;
}
function boreal_clear_products_cache() {
    delete_transient('boreal_products_v1');
    update_option('boreal_data_version', (string) time());
}
add_action('save_post_product', 'boreal_clear_products_cache');
add_action('woocommerce_update_product', 'boreal_clear_products_cache');
add_action('deleted_post', 'boreal_clear_products_cache');

/* ---------- URLs: keep the original .html addresses ---------- */
add_action('init', function () {
    add_rewrite_rule('^(about|contact|blog|stores|privacy|terms)\.html$', 'index.php?pagename=$matches[1]', 'top');
    add_rewrite_rule('^(shop|product|post|cart|checkout)\.html$', 'index.php?boreal_page=$matches[1]', 'top');
    add_rewrite_rule('^index\.html$', 'index.php?boreal_page=home', 'top');
    if (get_option('boreal_rules_ver') !== BOREAL_VER) {
        update_option('boreal_rules_ver', BOREAL_VER);
        flush_rewrite_rules(false);
    }
});
add_filter('query_vars', function ($v) { $v[] = 'boreal_page'; return $v; });
add_filter('page_link', function ($link, $id) {
    $p = get_post($id);
    if ($p && in_array($p->post_name, boreal_page_slugs(), true)) return home_url('/' . $p->post_name . '.html');
    return $link;
}, 10, 2);
add_filter('user_trailingslashit', function ($s) {
    return preg_match('/\.html(\?.*)?$/', rtrim($s, '/')) ? rtrim($s, '/') : $s;
});
add_filter('redirect_canonical', function ($url) {
    $uri = isset($_SERVER['REQUEST_URI']) ? parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '';
    return preg_match('/\.html$/', (string) $uri) ? false : $url;
});

function boreal_current_page() {
    $bp = get_query_var('boreal_page');
    if ($bp) return $bp === 'home' ? 'home' : $bp;
    if (is_front_page()) return 'home';
    if (is_page()) { $o = get_queried_object(); if ($o && in_array($o->post_name, boreal_page_slugs(), true)) return $o->post_name; }
    return '';
}

add_action('template_redirect', function () {
    $uri = isset($_SERVER['REQUEST_URI']) ? parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '';
    $isHtml = preg_match('/\.html$/', (string) $uri);
    if (preg_match('#^/stores(\.html)?/?$#', (string) $uri)) { wp_redirect(home_url('/'), 301); exit; }
    if (get_query_var('boreal_page') === 'home' && $isHtml) { wp_redirect(home_url('/'), 301); exit; }
    if (function_exists('is_product') && is_singular('product')) {
        global $post;
        wp_redirect(home_url('/product.html?id=' . $post->post_name), 301); exit;
    }
    if (function_exists('is_shop') && is_shop()) { wp_redirect(home_url('/shop.html'), 301); exit; }
    if (function_exists('is_cart') && is_cart()) { wp_redirect(home_url('/cart.html'), 301); exit; }
    if (function_exists('is_checkout') && is_checkout() && !(function_exists('is_wc_endpoint_url') && is_wc_endpoint_url())) { wp_redirect(home_url('/checkout.html'), 301); exit; }
    if (function_exists('is_product_category') && is_product_category()) {
        $t = get_queried_object();
        if ($t) { wp_redirect(home_url('/shop.html?cat=' . $t->slug), 301); exit; }
    }
    if (is_page() && !$isHtml && !is_front_page()) {
        $o = get_queried_object();
        if ($o && in_array($o->post_name, boreal_page_slugs(), true)) { wp_redirect(home_url('/' . $o->post_name . '.html'), 301); exit; }
    }
}, 1);

add_filter('template_include', function ($t) {
    if (boreal_current_page() !== '') return BOREAL_DIR . '/shell.php';
    return $t;
}, 99);

/* ---------- Head: keep it clean, stay out of the way of SEO plugins ---------- */
function boreal_seo_plugin_active() {
    return defined('WPSEO_VERSION') || class_exists('RankMath') || defined('RANK_MATH_VERSION') || defined('SEOPRESS_VERSION') || defined('AIOSEO_VERSION') || class_exists('The_SEO_Framework\Load');
}
add_action('wp_head', function () {
    if (boreal_seo_plugin_active()) return;
    $page = boreal_current_page();
    $d = boreal_page_descriptions();
    if ($page && isset($d[$page])) echo '<meta name="description" content="' . esc_attr($d[$page]) . '">' . "\n";
}, 1);
add_filter('pre_get_document_title', function ($title) {
    if (boreal_seo_plugin_active()) return $title;
    $page = boreal_current_page();
    if ($page === 'home') return 'Boreal Cannabis Co. | Pre-rolls, vapes and flower';
    $map = array('shop' => 'Shop', 'product' => 'Product', 'post' => 'Journal', 'cart' => 'Cart', 'checkout' => 'Checkout');
    if (isset($map[$page])) return $map[$page] . ' | Boreal Cannabis Co.';
    if ($page) { $t = boreal_page_titles(); if (isset($t[$page])) return $t[$page] . ' | Boreal Cannabis Co.'; }
    return $title;
}, 5);

add_action('wp_enqueue_scripts', function () {
    wp_dequeue_style('wp-block-library'); wp_dequeue_style('wp-block-library-theme'); wp_dequeue_style('classic-theme-styles'); wp_dequeue_style('global-styles');
    foreach (array('woocommerce-general', 'woocommerce-layout', 'woocommerce-smallscreen', 'wc-blocks-style', 'wc-blocks-vendors-style', 'woocommerce-inline') as $h) wp_dequeue_style($h);
    wp_dequeue_script('wc-cart-fragments');
}, 100);
remove_action('wp_enqueue_scripts', 'wp_enqueue_global_styles');
remove_action('wp_footer', 'wp_enqueue_global_styles', 1);
remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');
remove_action('wp_head', 'wp_generator');
remove_action('wp_head', 'wlwmanifest_link');
remove_action('wp_head', 'rsd_link');
remove_action('wp_head', 'wp_shortlink_wp_head');
remove_action('wp_head', 'feed_links', 2);
remove_action('wp_head', 'feed_links_extra', 3);
add_filter('woocommerce_enqueue_styles', '__return_empty_array');

/* ---------- One-time setup when the theme is activated ---------- */
add_action('after_switch_theme', 'boreal_setup');
add_action('init', function () {
    if (get_option('boreal_setup_done') !== BOREAL_VER) boreal_setup();
}, 40);
function boreal_setup() {
    update_option('boreal_setup_done', BOREAL_VER);
    $titles = boreal_page_titles();
    $ids = array();
    foreach (array_merge(array('home'), boreal_page_slugs()) as $slug) {
        $ex = get_page_by_path($slug, OBJECT, 'page');
        if ($ex) { $ids[$slug] = $ex->ID; continue; }
        $ids[$slug] = wp_insert_post(array('post_type' => 'page', 'post_status' => 'publish', 'post_title' => $titles[$slug], 'post_name' => $slug, 'post_content' => ''));
    }
    if (!empty($ids['home']) && !is_wp_error($ids['home'])) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', $ids['home']);
    }
    update_option('permalink_structure', '/%postname%/');
    update_option('blogname', 'Boreal Cannabis Co.');
    update_option('blogdescription', 'Pre-rolls, vapes and flower');
    flush_rewrite_rules(false);
}
