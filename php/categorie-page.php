<?php
declare(strict_types=1);
// Shared content of the 6 category pages (one file per competence of the tableau de synthèse, at the root:
// c1-gerer-le-patrimoine-informatique.php … c6-organiser-son-developpement-professionnel.php).
// The file sets $categoryNumber (1–6) then includes this one.
// Organised for the E5 jury, from the overview to the details:
//   hero (the competence) + "En bref" → sticky sommaire →
//   1 synthesis table of the réalisations → 2 savoir-faire → 3 detailed réalisations → 4 other evidence
require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/portfolio-data.php';

$n = (int) ($categoryNumber ?? 0);
if ($n < 1 || $n > count($synthCompetences)) {
    http_response_code(404);
    exit('Catégorie introuvable');
}
[$label, $skills, $short] = $synthCompetences[$n - 1];
$done = $e5Done[$n];
$extras = $e5Extras[$n];
$total = count($synthCompetences);
$plural = fn(int $count, string $word): string => $count . ' ' . $word . ($count > 1 ? 's' : '');

// réalisations grouped as in the tableau de synthèse: formation, stage 1re année, stage 2e année
$byPeriod = [];
foreach ($done as $i => $item) {
    $item['index'] = $i + 1;
    $byPeriod[$item['period']][] = $item;
}
// "En bref": how many réalisations in each period of the BTS, technologies used in them (most frequent first)
$periodCount = [];
foreach ($synthPeriods as [$slug, $periodLabel]) {
    $periodCount[$periodLabel] = count($byPeriod[$periodLabel] ?? []);
}
$techCount = [];
foreach ($done as $item) {
    foreach ($articleById[$item['article']]['tags'] ?? [] as $tag) {
        $techCount[$tag] = ($techCount[$tag] ?? 0) + 1;
    }
}
arsort($techCount);
$technologies = array_slice(array_keys($techCount), 0, 10);
$readUrl = fn(string $article): string => home_url('?article=' . rawurlencode($article) . '#articles');
$parts = [['cat-synthese', 'Synthèse'], ['cat-savoir-faire', 'Savoir-faire'], ['cat-realisations', 'Réalisations']];
if ($extras) {
    $parts[] = ['cat-preuves', 'Preuves'];
}
$cardIndex = 0;
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#0b1120">
<title>C<?= $n ?> · <?= e($label) ?> — Portfolio Jamar Carty</title>
<meta name="description" content="Catégorie C<?= $n ?> du tableau de synthèse (BTS SIO SLAM, épreuve E5) : <?= e($label) ?>. <?= $plural(count($done), 'réalisation') ?> de Jamar Carty qui la mettent en œuvre.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="icon" href="logo-jc.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<!-- loaded in the head on purpose: it marks the page for the entrance animations before the first paint -->
<script src="categorie.js"></script>
</head>
<body class="cat-page" data-prev="<?= $n > 1 ? e(category_url($n - 1)) : '' ?>" data-next="<?= $n < $total ? e(category_url($n + 1)) : '' ?>">

<?php $navBase = home_url(); $navCurrent = $n; require __DIR__ . '/site-nav.php'; ?>

<main id="contenu">
  <!-- the competence: name, meaning, key figures, and "En bref" (periods, technologies, evidence) -->
  <header class="cat-hero">
    <div class="container">
      <ol class="cat-crumbs" aria-label="Fil d’Ariane" data-anim>
        <li><a href="<?= e(home_url()) ?>">Portfolio</a></li>
        <li><a href="<?= e(home_url('#synthese')) ?>">Tableau de synthèse</a></li>
        <li aria-current="page">Catégorie C<?= $n ?></li>
      </ol>
      <div class="cat-hero-grid">
        <div class="cat-hero-main">
          <p class="cat-kicker" data-anim>Catégorie <?= $n ?> sur <?= $total ?> · bloc 1 · épreuve E5</p>
          <h1 data-anim><span class="cat-num">C<?= $n ?></span><span class="cat-title"><?= e($label) ?></span></h1>
          <p class="cat-desc" data-anim><?= e($e5Descriptions[$n]) ?></p>
          <ul class="cat-stats" data-anim>
            <li><strong data-count="<?= count($done) ?>"><?= count($done) ?></strong><span>réalisation<?= count($done) > 1 ? 's' : '' ?></span></li>
            <li><strong data-count="<?= count($skills) ?>"><?= count($skills) ?></strong><span>savoir-faire</span></li>
            <li><strong data-count="<?= count(array_filter($periodCount)) ?>"><?= count(array_filter($periodCount)) ?></strong><span>période<?= count(array_filter($periodCount)) > 1 ? 's' : '' ?> du BTS</span></li>
            <li><strong data-count="<?= count($extras) ?>"><?= count($extras) ?></strong><span>preuve<?= count($extras) > 1 ? 's' : '' ?> en plus</span></li>
          </ul>
        </div>
        <aside class="cat-brief" aria-labelledby="catBriefTitle" data-anim>
          <h2 id="catBriefTitle">En bref</h2>
          <div class="cat-brief-row">
            <p class="cat-brief-k">Où je l’ai mise en œuvre</p>
            <ol class="cat-periods">
<?php foreach ($periodCount as $periodLabel => $count): ?>
              <li class="<?= $count ? 'is-on' : 'is-off' ?>"><span class="cat-periods-dot" aria-hidden="true"></span><strong><?= e($periodLabel) ?></strong><small><?= $count ? $plural($count, 'réalisation') : 'aucune réalisation' ?></small></li>
<?php endforeach; ?>
            </ol>
          </div>
<?php if ($technologies): ?>
          <div class="cat-brief-row">
            <p class="cat-brief-k">Technologies et outils</p>
            <ul class="cat-brief-tech">
<?php foreach ($technologies as $tech): ?>
              <li><?= e($tech) ?></li>
<?php endforeach; ?>
            </ul>
          </div>
<?php endif; ?>
          <a class="cat-brief-go" href="#cat-synthese">Voir la synthèse des réalisations <span aria-hidden="true">↓</span></a>
        </aside>
      </div>
    </div>
  </header>

  <!-- sticky sommaire of the page: the part on screen is highlighted (categorie.js), ← → change category -->
  <div class="cat-subnav" role="navigation" aria-label="Sommaire de la page">
    <div class="container cat-subnav-inner">
      <span class="cat-subnav-badge" aria-hidden="true">C<?= $n ?></span>
      <ol>
<?php foreach ($parts as $i => [$id, $partLabel]): ?>
        <li><a href="#<?= $id ?>"><span><?= $i + 1 ?></span><?= e($partLabel) ?></a></li>
<?php endforeach; ?>
      </ol>
      <span class="cat-subnav-arrows">
<?php if ($n > 1): ?>
        <a href="<?= e(category_url($n - 1)) ?>" aria-label="Catégorie précédente : C<?= $n - 1 ?>" title="C<?= $n - 1 ?> · <?= e($synthCompetences[$n - 2][0]) ?> (←)">‹ C<?= $n - 1 ?></a>
<?php endif; ?>
<?php if ($n < $total): ?>
        <a href="<?= e(category_url($n + 1)) ?>" aria-label="Catégorie suivante : C<?= $n + 1 ?>" title="C<?= $n + 1 ?> · <?= e($synthCompetences[$n][0]) ?> (→)">C<?= $n + 1 ?> ›</a>
<?php endif; ?>
      </span>
      <span class="cat-subnav-progress" aria-hidden="true"><span></span></span>
    </div>
  </div>

  <!-- 1. everything at a glance: one line per réalisation -->
  <section class="cat-block" id="cat-synthese" aria-labelledby="catSynthTitle">
    <div class="container">
      <div class="cat-block-head cat-reveal">
        <span class="cat-step">1</span>
        <div><h2 id="catSynthTitle">Synthèse des réalisations</h2><p>Toutes les réalisations de la catégorie C<?= $n ?> d’un coup d’œil, dans l’ordre du tableau de synthèse.</p></div>
      </div>
      <div class="cat-table-wrap cat-reveal">
        <table class="cat-table">
          <caption class="sr-only">Réalisations qui mettent en œuvre la compétence C<?= $n ?> : période, date, ce que j’ai fait et autres compétences</caption>
          <thead>
            <tr><th scope="col">#</th><th scope="col">Réalisation</th><th scope="col">Période</th><th scope="col">Ce que j’ai fait · C<?= $n ?></th><th scope="col">Compétences</th><th scope="col"><span class="sr-only">Fiche</span></th></tr>
          </thead>
          <tbody>
<?php foreach ($done as $i => $item):
    $article = $articleById[$item['article']] ?? [];
    $covers = $synthArticleMap[$item['article']]['competences'] ?? []; ?>
            <tr>
              <td class="cat-t-n"><?= str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT) ?></td>
              <th scope="row"><a href="#art-<?= e($item['article']) ?>"><?= e($item['title']) ?></a></th>
              <td class="cat-t-period" data-label="Période"><?= e($item['period']) ?><?= !empty($article['date']) ? '<small>' . e($article['date']) . '</small>' : '' ?></td>
              <td class="cat-t-proof" data-label="Ce que j’ai fait"><?= e($item['proof']) ?></td>
              <td class="cat-t-comps" data-label="Compétences"><span class="cat-comps">
<?php foreach ($covers as $c): ?>
                <a href="<?= e(category_url($c)) ?>"<?= $c === $n ? ' aria-current="page"' : '' ?> title="<?= e($synthCompetences[$c - 1][0]) ?>">C<?= $c ?></a>
<?php endforeach; ?>
              </span></td>
              <td class="cat-t-go"><a href="<?= e($readUrl($item['article'])) ?>" aria-label="Lire la fiche : <?= e($item['title']) ?>">Fiche <span aria-hidden="true">→</span></a></td>
            </tr>
<?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 2. what the référentiel expects -->
  <section class="cat-block" id="cat-savoir-faire" aria-labelledby="catSkillsTitle">
    <div class="container">
      <div class="cat-block-head cat-reveal">
        <span class="cat-step">2</span>
        <div><h2 id="catSkillsTitle">Savoir-faire du référentiel</h2><p>Ce que le référentiel du BTS SIO attend pour la compétence C<?= $n ?>.</p></div>
      </div>
      <ol class="cat-skills">
<?php foreach ($skills as $i => $skill): ?>
        <li class="cat-reveal" style="--d:<?= $i ?>"><span><?= $i + 1 ?></span><?= e($skill) ?></li>
<?php endforeach; ?>
      </ol>
    </div>
  </section>

  <!-- 3. the réalisations in detail, by period of the BTS -->
  <section class="cat-block" id="cat-realisations" aria-labelledby="catArticlesTitle">
    <div class="container">
      <div class="cat-block-head cat-reveal">
        <span class="cat-step">3</span>
        <div><h2 id="catArticlesTitle">Mes réalisations en détail</h2><p><?= $plural(count($done), 'article') ?> classé<?= count($done) > 1 ? 's' : '' ?> par période. « Lire la fiche » ouvre la fiche complète avec les captures.</p></div>
      </div>
<?php foreach ($byPeriod as $period => $items): ?>
      <div class="cat-period">
        <h3 class="cat-period-title cat-reveal"><span class="cat-period-dot" aria-hidden="true"></span><?= e($period) ?> <span class="cat-period-count"><?= count($items) ?></span></h3>
        <div class="cat-grid">
<?php foreach ($items as $i => $item):
    $article = $articleById[$item['article']] ?? [];
    $covers = $synthArticleMap[$item['article']]['competences'] ?? [];
    $read = $readUrl($item['article']); ?>
          <article class="cat-card cat-reveal" id="art-<?= e($item['article']) ?>" style="--d:<?= $i ?>">
            <a class="cat-cover" href="<?= e($read) ?>" tabindex="-1" aria-hidden="true">
<?php if (!empty($article['cover'])): ?>
              <img src="<?= e($article['cover']) ?>" alt="" loading="<?= $cardIndex++ < 2 ? 'eager' : 'lazy' ?>" decoding="async" width="640" height="360">
<?php endif; ?>
              <span class="cat-card-n"><?= str_pad((string) $item['index'], 2, '0', STR_PAD_LEFT) ?></span>
            </a>
            <div class="cat-card-body">
              <p class="cat-meta"><?= e($item['period']) ?><?= !empty($article['date']) ? ' · ' . e($article['date']) : '' ?></p>
              <h4><a href="<?= e($read) ?>"><?= e($article['title'] ?? $item['title']) ?></a></h4>
              <p class="cat-row">Ligne du tableau : <?= e($item['title']) ?></p>
<?php if (!empty($article['summary'])): ?>
              <p class="cat-summary"><?= e($article['summary']) ?></p>
<?php endif; ?>
<?php if ($item['proof'] !== ''): ?>
              <div class="cat-proof"><span>Ce que j’ai fait · C<?= $n ?></span><p><?= e($item['proof']) ?></p></div>
<?php endif; ?>
<?php if (!empty($article['tags'])): ?>
              <ul class="cat-tags" aria-label="Technologies">
<?php foreach (array_slice($article['tags'], 0, 5) as $tag): ?>
                <li><?= e($tag) ?></li>
<?php endforeach; ?>
              </ul>
<?php endif; ?>
              <div class="cat-foot">
                <span class="cat-comps" aria-label="Catégories de cette réalisation">
<?php foreach ($covers as $c): ?>
                  <a href="<?= e(category_url($c)) ?>"<?= $c === $n ? ' aria-current="page"' : '' ?> title="<?= e($synthCompetences[$c - 1][0]) ?>">C<?= $c ?></a>
<?php endforeach; ?>
                </span>
                <a class="cat-read" href="<?= e($read) ?>">Lire la fiche <span aria-hidden="true">→</span></a>
              </div>
            </div>
          </article>
<?php endforeach; ?>
        </div>
      </div>
<?php endforeach; ?>
    </div>
  </section>

<?php if ($extras): ?>
  <!-- 4. other evidence: attestations and documents -->
  <section class="cat-block" id="cat-preuves" aria-labelledby="catExtrasTitle">
    <div class="container">
      <div class="cat-block-head cat-reveal">
        <span class="cat-step">4</span>
        <div><h2 id="catExtrasTitle">Preuves complémentaires</h2><p>Attestations et documents qui appuient la compétence C<?= $n ?>.</p></div>
      </div>
      <ul class="cat-extras">
<?php foreach ($extras as $i => $extra): ?>
        <li class="cat-reveal" style="--d:<?= $i ?>"><a href="<?= e($extra['href']) ?>" target="_blank" rel="noopener<?= !empty($extra['external']) ? ' noreferrer' : '' ?>"><small><?= e($extra['kind']) ?></small><?= e($extra['label']) ?><span class="cat-ext" aria-hidden="true">↗</span></a></li>
<?php endforeach; ?>
      </ul>
    </div>
  </section>
<?php endif; ?>

  <section class="cat-block cat-end" aria-label="Autres catégories">
    <div class="container">
      <div class="cat-pager cat-reveal">
<?php if ($n > 1): ?>
        <a href="<?= e(category_url($n - 1)) ?>" rel="prev"><small>← Catégorie précédente</small><span><b>C<?= $n - 1 ?></b> <?= e($synthCompetences[$n - 2][0]) ?></span></a>
<?php else: ?>
        <a href="<?= e(home_url('#synthese')) ?>"><small>← Retour</small><span>Tableau de synthèse</span></a>
<?php endif; ?>
<?php if ($n < $total): ?>
        <a href="<?= e(category_url($n + 1)) ?>" rel="next" class="cat-next"><small>Catégorie suivante →</small><span><b>C<?= $n + 1 ?></b> <?= e($synthCompetences[$n][0]) ?></span></a>
<?php else: ?>
        <a href="<?= e(home_url('#synthese')) ?>" class="cat-next"><small>Retour →</small><span>Tableau de synthèse</span></a>
<?php endif; ?>
      </div>
      <p class="cat-keys">Astuce : touches <kbd>←</kbd> <kbd>→</kbd> pour changer de catégorie, <kbd>1</kbd> à <kbd><?= count($parts) ?></kbd> pour aller à une partie.</p>
    </div>
  </section>
</main>

<a class="cat-top-btn" href="#contenu" aria-label="Revenir en haut de la page">↑</a>

<footer>
  <div class="container">
    <span>© <?= date('Y') ?> Jamar Carty</span>
    <span class="footer-school"><img src="images/logo-afip.svg" alt="AFIP" width="153" height="102">BTS SIO — Option SLAM</span>
    <a href="<?= e(home_url()) ?>">Retour au portfolio</a>
  </div>
</footer>

<script src="background.js?v=<?= md5_file(__DIR__ . '/../background.js') ?>"></script>
<script src="nav.js"></script>
</body>
</html>
