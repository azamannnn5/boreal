<?php
/**
 * Plugin Name: Boreal Core
 * Description: Boreal store support: product import into WooCommerce, order and contact handling, Boreal details on products, and a small settings screen.
 * Version: 1.0.0
 */
if (!defined('ABSPATH')) exit;

define('BOREAL_CORE_DIR', __DIR__);

if (!function_exists('boreal_cfg')) {
    function boreal_cfg() {
        $free = get_option('boreal_free_ship', '300'); $rate = get_option('boreal_ship_rate', '9.99'); $tax = get_option('boreal_tax_pct', '13');
        return array('free' => is_numeric($free) ? (float) $free : 300.0, 'rate' => is_numeric($rate) ? (float) $rate : 9.99, 'tax' => is_numeric($tax) ? (float) $tax : 13.0);
    }
}

if (!function_exists('boreal_store_email')) {
    function boreal_store_email() {
        $e = get_option('boreal_store_email');
        return $e ? $e : 'info@borealcannabisstore.com';
    }
}

add_action('init', function () {
    if (!get_option('boreal_store_email')) update_option('boreal_store_email', 'info@borealcannabisstore.com');
}, 5);

/* ---------- Make sure the Boreal theme is the active theme (once) ---------- */
add_action('init', function () {
    if (get_option('boreal_theme_switched')) return;
    $theme = wp_get_theme('boreal');
    if (!$theme->exists()) return;
    update_option('boreal_theme_switched', '1');
    if (get_stylesheet() !== 'boreal') switch_theme('boreal');
}, 5);

/* ---------- WooCommerce settings for an order-by-request store (once) ---------- */
add_action('init', function () {
    if (!class_exists('WooCommerce') || get_option('boreal_wc_configured')) return;
    update_option('boreal_wc_configured', '1');
    update_option('woocommerce_coming_soon', 'no');
    update_option('woocommerce_store_pages_only', 'no');
    update_option('woocommerce_currency', 'CAD');
    update_option('woocommerce_default_country', 'CA:ON');
    update_option('woocommerce_calc_taxes', 'no');
    update_option('woocommerce_ship_to_countries', 'disabled');
    update_option('woocommerce_enable_coupons', 'yes');
    update_option('woocommerce_cheque_settings', array('enabled' => 'yes', 'title' => 'Pay on confirmation', 'description' => 'We email you to arrange payment and delivery.'));
    update_option('woocommerce_bacs_settings', array('enabled' => 'no'));
    update_option('woocommerce_cod_settings', array('enabled' => 'no'));
    update_option('woocommerce_paypal_settings', array('enabled' => 'no'));
}, 20);

/* ---------- Product import into WooCommerce (runs in small batches) ---------- */
add_action('init', 'boreal_import_batch', 60);
function boreal_import_batch() {
    if (!class_exists('WooCommerce') || get_option('boreal_import_state') === 'done') return;
    if (get_option('boreal_theme_switched') !== '1') return;
    if (get_transient('boreal_import_lock')) return;
    set_transient('boreal_import_lock', 1, 90);
    @set_time_limit(120);
    $json = json_decode(file_get_contents(BOREAL_CORE_DIR . '/data/products.json'), true);
    if (!$json) { delete_transient('boreal_import_lock'); return; }

    $terms = array();
    foreach ($json['cats'] as $c) {
        $t = term_exists($c['id'], 'product_cat');
        if (!$t) $t = wp_insert_term($c['name'], 'product_cat', array('slug' => $c['id'], 'description' => $c['blurb']));
        if (!is_wp_error($t)) $terms[$c['id']] = (int) (is_array($t) ? $t['term_id'] : $t);
    }
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';

    $done = 0; $total = count($json['products']);
    $images_dir = get_theme_root() . '/boreal/images/';
    $created = 0;
    foreach ($json['products'] as $p) {
        $existing = get_page_by_path($p['id'], OBJECT, 'product');
        if ($existing) { $done++; continue; }
        if ($created >= 4) continue;
        $prod = new WC_Product_Simple();
        $prod->set_name($p['name']);
        $prod->set_slug($p['id']);
        $prod->set_status('publish');
        $prod->set_catalog_visibility('visible');
        $prod->set_regular_price((string) $p['price']);
        $prod->set_short_description($p['note']);
        $prod->set_sku('BRL-' . str_pad((string) ($p['idx'] + 1), 3, '0', STR_PAD_LEFT));
        $prod->set_manage_stock(false);
        $prod->set_stock_status('instock');
        $prod->set_menu_order((int) $p['idx']);
        if (isset($terms[$p['cat']])) $prod->set_category_ids(array($terms[$p['cat']]));
        $pid = $prod->save();
        if (!$pid) continue;
        update_post_meta($pid, '_boreal_line', $p['line']);
        update_post_meta($pid, '_boreal_type', $p['type']);
        update_post_meta($pid, '_boreal_thc', $p['thc']);
        update_post_meta($pid, '_boreal_terps', $p['terps']);
        update_post_meta($pid, '_boreal_pack', $p['pack']);
        update_post_meta($pid, '_boreal_note', $p['note']);
        foreach (array('png', 'jpg', 'jpeg', 'webp') as $ext) {
            $src = $images_dir . $p['id'] . '.' . $ext;
            if (is_file($src)) {
                $tmp = wp_tempnam($p['id'] . '.' . $ext);
                copy($src, $tmp);
                $att = media_handle_sideload(array('name' => $p['id'] . '.' . $ext, 'tmp_name' => $tmp), $pid, $p['name']);
                if (!is_wp_error($att)) set_post_thumbnail($pid, $att); else @unlink($tmp);
                break;
            }
        }
        $created++; $done++;
    }
    if ($done >= $total) {
        update_option('boreal_import_state', 'done');
        boreal_clear_products_cache_safe();
    }
    update_option('boreal_import_progress', $done . '/' . $total);
    delete_transient('boreal_import_lock');
}
function boreal_clear_products_cache_safe() {
    delete_transient('boreal_products_v1');
    update_option('boreal_data_version', (string) time());
}

/* ---------- "Boreal details" box on the product edit screen ---------- */
add_action('add_meta_boxes', function () {
    add_meta_box('boreal_details', 'Boreal details', 'boreal_details_box', 'product', 'normal', 'high');
});
function boreal_details_fields() {
    return array('_boreal_line' => 'Product line (id, e.g. cordwood)', '_boreal_type' => 'Species (Indica, Sativa, Hybrid)', '_boreal_thc' => 'THC range (e.g. 22-26%)', '_boreal_terps' => 'Terpenes (comma separated)', '_boreal_pack' => 'Pack size (e.g. 10 x 0.35 g)', '_boreal_note' => 'Flavour note');
}
function boreal_details_box($post) {
    wp_nonce_field('boreal_details', 'boreal_details_nonce');
    echo '<p>These show on the product flip card and product page.</p><table class="form-table">';
    foreach (boreal_details_fields() as $k => $label) {
        echo '<tr><th><label for="' . esc_attr($k) . '">' . esc_html($label) . '</label></th><td><input type="text" class="large-text" id="' . esc_attr($k) . '" name="' . esc_attr($k) . '" value="' . esc_attr(get_post_meta($post->ID, $k, true)) . '"></td></tr>';
    }
    echo '</table>';
}
add_action('save_post_product', function ($id) {
    if (!isset($_POST['boreal_details_nonce']) || !wp_verify_nonce($_POST['boreal_details_nonce'], 'boreal_details')) return;
    if (!current_user_can('edit_post', $id)) return;
    foreach (array_keys(boreal_details_fields()) as $k) {
        if (isset($_POST[$k])) update_post_meta($id, $k, sanitize_text_field(wp_unslash($_POST[$k])));
    }
});

/* ---------- Settings screen ---------- */
add_action('admin_menu', function () {
    add_options_page('Boreal settings', 'Boreal settings', 'manage_options', 'boreal-settings', function () {
        if (isset($_POST['boreal_store_email']) && check_admin_referer('boreal_settings') && current_user_can('manage_options')) {
            update_option('boreal_store_email', sanitize_email(wp_unslash($_POST['boreal_store_email'])));
            foreach (array('boreal_free_ship', 'boreal_ship_rate', 'boreal_tax_pct') as $k) {
                if (isset($_POST[$k]) && is_numeric($_POST[$k]) && $_POST[$k] >= 0) update_option($k, (string) (float) $_POST[$k]);
            }
            boreal_clear_products_cache_safe();
            echo '<div class="updated"><p>Saved.</p></div>';
        }
        echo '<div class="wrap"><h1>Boreal settings</h1><form method="post">';
        wp_nonce_field('boreal_settings');
        echo '<table class="form-table"><tr><th><label for="boreal_store_email">Store email</label></th><td><input type="email" class="regular-text" id="boreal_store_email" name="boreal_store_email" value="' . esc_attr(get_option('boreal_store_email', get_option('admin_email'))) . '"><p class="description">Shown on the Contact page. Orders and messages are sent here.</p></td></tr>'
            . '<tr><th><label for="boreal_free_ship">Free shipping over ($)</label></th><td><input type="number" step="0.01" min="0" id="boreal_free_ship" name="boreal_free_ship" value="' . esc_attr(boreal_cfg()['free']) . '"><p class="description">Orders at or above this subtotal ship free. Also shown in the site banner and cart.</p></td></tr>'
            . '<tr><th><label for="boreal_ship_rate">Shipping rate ($)</label></th><td><input type="number" step="0.01" min="0" id="boreal_ship_rate" name="boreal_ship_rate" value="' . esc_attr(boreal_cfg()['rate']) . '"><p class="description">Flat rate below the free shipping amount.</p></td></tr>'
            . '<tr><th><label for="boreal_tax_pct">Estimated tax (%)</label></th><td><input type="number" step="0.01" min="0" id="boreal_tax_pct" name="boreal_tax_pct" value="' . esc_attr(boreal_cfg()['tax']) . '"><p class="description">Shown as an estimate in the cart and on orders.</p></td></tr></table>';
        submit_button();
        echo '</form></div>';
    });
});

/* ---------- Messages (contact form) ---------- */
add_action('init', function () {
    register_post_type('boreal_message', array('labels' => array('name' => 'Messages', 'singular_name' => 'Message'), 'public' => false, 'show_ui' => true, 'menu_icon' => 'dashicons-email', 'supports' => array('title', 'editor'), 'capability_type' => 'post', 'capabilities' => array('create_posts' => 'do_not_allow'), 'map_meta_cap' => true));
});

/* ---------- REST: orders and contact ---------- */
add_action('rest_api_init', function () {
    register_rest_route('boreal/v1', '/order', array('methods' => 'POST', 'callback' => 'boreal_rest_order', 'permission_callback' => '__return_true'));
    register_rest_route('boreal/v1', '/contact', array('methods' => 'POST', 'callback' => 'boreal_rest_contact', 'permission_callback' => '__return_true'));
});
function boreal_rate_limited($key) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'x';
    $k = 'boreal_rl_' . $key . '_' . md5($ip);
    $n = (int) get_transient($k);
    if ($n >= 20) return true;
    set_transient($k, $n + 1, HOUR_IN_SECONDS);
    return false;
}
function boreal_mail($to, $subject, $body, $reply_to = '') {
    $headers = array('Content-Type: text/html; charset=UTF-8');
    if ($reply_to) $headers[] = 'Reply-To: ' . $reply_to;
    return wp_mail($to, $subject, '<div style="font-family:Arial,sans-serif;color:#06231a;max-width:600px">' . $body . '</div>', $headers);
}
function boreal_rest_order(WP_REST_Request $req) {
    if (boreal_rate_limited('order')) return new WP_REST_Response(array('ok' => false, 'message' => 'Too many requests'), 429);
    $d = $req->get_json_params();
    $first = sanitize_text_field($d['first'] ?? ''); $last = sanitize_text_field($d['last'] ?? '');
    $email = sanitize_email($d['email'] ?? '');
    $addr = sanitize_text_field($d['address'] ?? ''); $city = sanitize_text_field($d['city'] ?? '');
    $prov = sanitize_text_field($d['province'] ?? ''); $postal = sanitize_text_field($d['postal'] ?? '');
    $items = is_array($d['items'] ?? null) ? $d['items'] : array();
    if (!$first || !$last || !is_email($email) || !$addr || !$city || !$postal || !$items || count($items) > 60) return new WP_REST_Response(array('ok' => false, 'message' => 'Invalid order'), 422);
    $order = wc_create_order();
    $sub = 0; $lines = array();
    foreach ($items as $it) {
        $slug = sanitize_title($it['id'] ?? ''); $q = max(1, min(20, (int) ($it['q'] ?? 1)));
        $post = get_page_by_path($slug, OBJECT, 'product');
        $prod = $post ? wc_get_product($post->ID) : null;
        if (!$prod) continue;
        $order->add_product($prod, $q);
        $sub += (float) $prod->get_price() * $q;
        $lines[] = esc_html($prod->get_name()) . ' x ' . $q . ' - $' . number_format((float) $prod->get_price() * $q, 2);
    }
    if (!$lines) { $order->delete(true); return new WP_REST_Response(array('ok' => false, 'message' => 'No valid items'), 422); }
    $cfg = boreal_cfg();
    $ship = $sub >= $cfg['free'] ? 0 : $cfg['rate'];
    if ($ship > 0) { $s = new WC_Order_Item_Fee(); $s->set_name('Shipping'); $s->set_total($ship); $order->add_item($s); }
    $tax = round(($sub + $ship) * $cfg['tax'] / 100, 2);
    $t = new WC_Order_Item_Fee(); $t->set_name('Estimated tax (' . rtrim(rtrim(number_format($cfg['tax'], 2), '0'), '.') . '%)'); $t->set_total($tax); $order->add_item($t);
    $order->set_address(array('first_name' => $first, 'last_name' => $last, 'email' => $email, 'address_1' => $addr, 'city' => $city, 'state' => $prov, 'postcode' => $postal, 'country' => 'CA'), 'billing');
    $order->set_address(array('first_name' => $first, 'last_name' => $last, 'address_1' => $addr, 'city' => $city, 'state' => $prov, 'postcode' => $postal, 'country' => 'CA'), 'shipping');
    $order->set_payment_method('cheque');
    $order->calculate_totals(false);
    $order->update_status('on-hold', 'Order placed on the Boreal website. Arrange payment by email.');
    $order->save();
    $total = (float) $order->get_total();
    $no = '#' . $order->get_order_number();
    $summary = '<p>' . implode('<br>', $lines) . '</p><p>Shipping: $' . number_format($ship, 2) . '<br>Estimated tax: $' . number_format($tax, 2) . '<br><b>Total: $' . number_format($total, 2) . '</b></p>';
    $cust = esc_html($first . ' ' . $last) . '<br>' . esc_html($email) . '<br>' . esc_html("$addr, $city, $prov $postal");
    boreal_mail(boreal_store_email(), 'New order ' . $no . ' from ' . $first . ' ' . $last, '<h2>New order ' . esc_html($no) . '</h2>' . $summary . '<p>' . $cust . '</p><p>Reply to this email to send payment details.</p>', $email);
    boreal_mail($email, 'Your Boreal Cannabis Co. order ' . $no, '<h2>Thank you, ' . esc_html($first) . '</h2><p>We received your order ' . esc_html($no) . '. We will email you shortly to arrange payment and delivery.</p>' . $summary, boreal_store_email());
    return new WP_REST_Response(array('ok' => true, 'no' => $no, 'total' => $total), 200);
}
function boreal_rest_contact(WP_REST_Request $req) {
    if (boreal_rate_limited('contact')) return new WP_REST_Response(array('ok' => false, 'message' => 'Too many requests'), 429);
    $d = $req->get_json_params();
    $name = sanitize_text_field($d['name'] ?? ''); $email = sanitize_email($d['email'] ?? '');
    $subject = sanitize_text_field($d['subject'] ?? 'General question'); $msg = sanitize_textarea_field($d['message'] ?? '');
    if (!$name || !is_email($email) || !$msg) return new WP_REST_Response(array('ok' => false, 'message' => 'Invalid message'), 422);
    wp_insert_post(array('post_type' => 'boreal_message', 'post_status' => 'publish', 'post_title' => $subject . ' - ' . $name . ' <' . $email . '>', 'post_content' => $msg));
    $body = '<p><b>' . esc_html($name) . '</b> (' . esc_html($email) . ')</p><p>' . nl2br(esc_html($msg)) . '</p>';
    boreal_mail(boreal_store_email(), 'Website message: ' . $subject, '<h2>New message</h2>' . $body, $email);
    boreal_mail($email, 'We got your message', '<p>Hi ' . esc_html($name) . ', thanks for writing to Boreal Cannabis Co. We will reply within two business days.</p>', boreal_store_email());
    return new WP_REST_Response(array('ok' => true), 200);
}

/* Do not send WooCommerce's own new-order emails: the REST handler sends branded ones */
add_filter('woocommerce_email_enabled_new_order', '__return_false');
add_filter('woocommerce_email_enabled_customer_on_hold_order', '__return_false');

/* ---------- Final domain: answer on borealcannabisstore.com as well as the temporary address ---------- */
add_filter('pre_option_home', 'boreal_host_url');
add_filter('pre_option_siteurl', 'boreal_host_url');
function boreal_host_url($value) {
    $h = strtolower(isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
    $h = preg_replace('/^www\./', '', $h);
    if ($h === 'borealcannabisstore.com') return 'https://borealcannabisstore.com';
    return false;
}
