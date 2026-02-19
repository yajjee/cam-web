<?php
/**
 * App bootstrap: session, routing. Output: head, initial state, foot.
 * The Vue app (frontend/js/app.js) mounts on #app and handles UI, auth (client-side), and views.
 */
$root = dirname(__DIR__);
$login_error = '';

session_start();

// Handle logout (optional: sync with PHP session)
if (isset($_GET['action']) && $_GET['action'] === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    header('Location: ' . (isset($_SERVER['SCRIPT_NAME']) ? $_SERVER['SCRIPT_NAME'] : '/index.php'));
    exit;
}

$logged_in = !empty($_SESSION['user_id']);
$user_name = $_SESSION['user_name'] ?? '';
$user_email = $_SESSION['user_email'] ?? '';

// Optional: pass PHP session state to Vue (Vue app can use its own localStorage auth instead)
$initial_state = [
    'isLoggedIn' => $logged_in,
    'currentUser' => $logged_in ? [
        'name' => $user_name,
        'email' => $user_email,
        'displayName' => $user_name,
        'initials' => mb_substr($user_name, 0, 2, 'UTF-8') ?: 'U',
        'role' => null
    ] : null
];

require $root . '/frontend/html/core/head.html';
?>
<script>window.__INITIAL_STATE__ = <?php echo json_encode($initial_state); ?>;</script>
<?php
require $root . '/frontend/html/core/foot.html';
