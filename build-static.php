<?php
declare(strict_types=1);

// Builds a static copy of the portfolio for GitHub Pages (no PHP there):
//   php build-static.php [output-dir]   (default: _site)
// The contact form is sent through FormSubmit instead of contact.php, and the admin area is left out.

$root = __DIR__;
$out = $argv[1] ?? $root . '/_site';
$contactEndpoint = 'https://formsubmit.co/ajax/jamarcarty131@gmail.com';

// links between pages point to the static files (php/portfolio-data.php: category_url(), home_url())
define('STATIC_BUILD', true);

// render index.php as a first-time visitor would see it
ob_start();
require $root . '/index.php';
$html = ob_get_clean();

$html = preg_replace('/\s*<input type="hidden" name="csrf_token"[^>]*>/', '', $html);
$html = str_replace('action="contact.php"', 'action="' . $contactEndpoint . '"', $html);
// FormSubmit options: its own honeypot field name, no captcha page, a readable e-mail
$html = str_replace('name="website"', 'name="_honey"', $html);
$html = str_replace(
    '<div class="field-trap"',
    "<input type=\"hidden\" name=\"_subject\" value=\"Nouveau message depuis le portfolio\">\n"
    . "          <input type=\"hidden\" name=\"_captcha\" value=\"false\">\n"
    . "          <input type=\"hidden\" name=\"_template\" value=\"table\">\n"
    . '          <div class="field-trap"',
    $html
);
$html = preg_replace('/\s*<a class="footer-admin".*?<\/a>/s', '', $html);

// GitHub Pages sends no security headers (php/bootstrap.php does on a PHP server): the same policy goes
// in <meta> tags, adapted to the static site (contact form posted to FormSubmit, no admin area)
$securityMeta = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; "
    . "script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    . "font-src https://fonts.gstatic.com; img-src 'self' data: https://static.wixstatic.com; "
    . "connect-src 'self' https://formsubmit.co; form-action https://formsubmit.co; "
    . "base-uri 'self'; object-src 'none'; upgrade-insecure-requests\">\n"
    . "<meta name=\"referrer\" content=\"strict-origin-when-cross-origin\">\n";
$secure = fn(string $page): string => preg_replace('/<meta charset="utf-8">\s*/i', '$0' . $securityMeta, $page, 1);
$html = $secure($html);

// cache busting: phones keep style.css and scripts cached, so a new deploy could show new HTML with old CSS
$bust = fn(string $html): string => preg_replace_callback('/(href|src)="([\w-]+\.(?:css|js))"/', function ($m) use ($root) {
    $file = $root . '/' . $m[2];
    return is_file($file) ? sprintf('%s="%s?v=%s"', $m[1], $m[2], substr(md5_file($file), 0, 8)) : $m[0];
}, $html);
$html = $bust($html);

// one page per category of the tableau de synthèse (c1-….php … c6-….php, content in php/categorie-page.php),
// written as c1-gerer-le-patrimoine-informatique.html …
$categoryPages = [];
// (the page runs in this scope and uses $c and $n itself: the page number lives in $pageNumber)
foreach (range(1, count($synthCompetences)) as $pageNumber) {
    $pageName = category_slug($pageNumber) . '.html';
    ob_start();
    require $root . '/' . category_slug($pageNumber) . '.php';
    $categoryPages[$pageName] = $secure($bust(ob_get_clean()));
}

if (is_dir($out)) {
    exit("Output folder already exists: $out\n");
}
mkdir($out, 0777, true);
file_put_contents("$out/index.html", $html);
foreach ($categoryPages as $name => $page) {
    file_put_contents("$out/$name", $page);
}
touch("$out/.nojekyll");

// static files served as-is; PHP, admin and private data stay out
$skip = ['/^\./', '/\.php$/', '/^admin\//', '/^php\//', '/^data\//', '/^_site\//', '/\.code-workspace$/', '/^README\.md$/'];
$files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
foreach ($files as $file) {
    $path = str_replace('\\', '/', substr($file->getPathname(), strlen($root) + 1));
    foreach ($skip as $pattern) {
        if (preg_match($pattern, $path)) continue 2;
    }
    @mkdir(dirname("$out/$path"), 0777, true);
    $content = file_get_contents($file->getPathname());
    // old redirect pages point to index.php
    if (str_ends_with($path, '.html')) {
        $content = str_replace('index.php', './', $content);
    }
    file_put_contents("$out/$path", $content);
}

echo "Static site written to $out\n";
