<?php
declare(strict_types=1);

// Data of the portfolio shared by index.php and the competence pages (categorie.php):
// certificates, the tableau de synthèse (competences C1–C6, réalisations), the articles (articles.json)
// and, for each competence, what I did in each réalisation and the other evidence.

// certificats (section Atouts): card + explanation shown in the certificate viewer (certificats.js)
// each one: what the document is, the result, the details, what it taught, the BTS SIO competences it supports
$certificats = [
  // each certificate: one card on the page; 'docs' = the documents shown in the viewer
  // (short text: one sentence, the result, up to 3 key points, competences C1 to C6)
  [
    'badge' => 'MOOC', 'title' => 'SecNumacadémie', 'meta' => 'ANSSI · 2023',
    'docs' => [[
      'file' => 'anssi.jpg', 'w' => 1754, 'h' => 1241,
      'alt' => "Attestation de suivi SecNumacadémie de l'ANSSI délivrée à Jamar Carty",
      'title' => 'SecNumacadémie', 'badge' => 'MOOC · ANSSI',
      'about' => 'Le MOOC de l’ANSSI sur les bases de la cybersécurité.',
      'result' => '4 modules validés · 82 à 96 %',
      'points' => ['Mots de passe et double authentification', 'Navigation sûre et hameçonnage', 'Sécurité du poste et sauvegardes'],
      'skills' => [1, 2],
    ]],
  ],
  [
    'badge' => 'Certificat', 'title' => 'Cyber Awareness 2025', 'meta' => 'DoD Cyber Exchange · 2024',
    'docs' => [[
      'file' => 'cyber-awareness.jpg', 'w' => 1754, 'h' => 1241,
      'alt' => 'Certificat Cyber Awareness Challenge 2025 délivré à Jamar Carty',
      'title' => 'Cyber Awareness Challenge 2025', 'badge' => 'Certificat · en anglais',
      'about' => 'Sensibilisation à la cybersécurité du Département de la Défense américain.',
      'result' => 'Terminé · novembre 2024',
      'points' => ['Hameçonnage et ingénierie sociale', 'Protection des informations sensibles', 'Sécurité mobile et télétravail'],
      'skills' => [1, 6],
    ]],
  ],
  [
    'badge' => 'Certification', 'title' => 'Pix · 434 pix', 'meta' => 'Niveau Indépendant 2 · 2026',
    'docs' => [[
      'file' => 'pix.jpg', 'w' => 1754, 'h' => 1241,
      'alt' => 'Certification Pix, niveau Indépendant 2, délivrée à Jamar Carty',
      'title' => 'Certification Pix', 'badge' => 'Certification nationale',
      'about' => 'La certification officielle des compétences numériques.',
      'result' => '434 pix · niveau Indépendant 2',
      'points' => ['Recherche et fiabilité de l’information', 'Outils bureautiques et collaboratifs', 'Protection des données'],
      'skills' => [6],
    ]],
  ],
  [
    'badge' => '5 modules', 'title' => 'RGPD · L’atelier CNIL', 'meta' => 'CNIL · 2023 · 90 à 100 %',
    'docs' => [
      ['file' => 'cnil-1.jpg', 'w' => 1754, 'h' => 1241, 'alt' => "Attestation CNIL, L'atelier RGPD, Module 1, délivrée à Jamar Carty",
       'title' => 'Le RGPD et ses notions clés', 'badge' => 'CNIL · Module 1', 'about' => 'Les bases du RGPD.', 'result' => 'Score 90 %',
       'points' => ['Donnée personnelle et traitement', 'Responsable de traitement et sous-traitant'], 'skills' => [1, 3]],
      ['file' => 'cnil-2.jpg', 'w' => 1754, 'h' => 1241, 'alt' => "Attestation CNIL, L'atelier RGPD, Module 2, délivrée à Jamar Carty",
       'title' => 'Les principes de la protection des données', 'badge' => 'CNIL · Module 2', 'about' => 'Les règles de chaque traitement de données.', 'result' => 'Score 100 %',
       'points' => ['Finalité et base légale', 'Minimisation et durée de conservation', 'Droits des personnes'], 'skills' => [1, 3]],
      ['file' => 'cnil-3.jpg', 'w' => 1754, 'h' => 1241, 'alt' => "Attestation CNIL, L'atelier RGPD, Module 3, délivrée à Jamar Carty",
       'title' => 'Les responsabilités des acteurs', 'badge' => 'CNIL · Module 3', 'about' => 'Qui est responsable de quoi.', 'result' => 'Score 100 %',
       'points' => ['Principe de responsabilité', 'Gestion d’une violation de données'], 'skills' => [1, 4]],
      ['file' => 'cnil-4.jpg', 'w' => 1754, 'h' => 1241, 'alt' => "Attestation CNIL, L'atelier RGPD, Module 4, délivrée à Jamar Carty",
       'title' => 'Le DPO et les outils de la conformité', 'badge' => 'CNIL · Module 4', 'about' => 'Le délégué à la protection des données et ses outils.', 'result' => 'Score 93 %',
       'points' => ['Rôle du DPO', 'Registre des traitements', 'Analyse d’impact (AIPD)'], 'skills' => [1, 4]],
      ['file' => 'cnil-5.png', 'w' => 1523, 'h' => 1523, 'alt' => "Attestation CNIL, L'atelier RGPD, Module 5, délivrée à Jamar Carty",
       'title' => 'Les collectivités territoriales', 'badge' => 'CNIL · Module 5', 'about' => 'Le RGPD dans les services publics locaux.', 'result' => 'Score 96 %',
       'points' => ['Traitements propres aux collectivités'], 'skills' => [1, 5]],
    ],
  ],
];

// tableau de synthèse (bloc 1, épreuve E5): used by the E5 section, the table and the article filters
// each competence: full title, its skills, short label for the mobile chips
$synthCompetences = [
  ['Gérer le patrimoine informatique', ['Recenser et identifier les ressources numériques', 'Exploiter des référentiels, normes et standards adoptés par le prestataire informatique', 'Mettre en place et vérifier les niveaux d’habilitation associés à un service', 'Vérifier les conditions de la continuité d’un service informatique', 'Gérer des sauvegardes', 'Vérifier le respect des règles d’utilisation des ressources numériques'], 'Patrimoine informatique'],
  ['Répondre aux incidents et aux demandes d’assistance et d’évolution', ['Collecter, suivre et orienter des demandes', 'Traiter des demandes concernant les services réseau et système, applicatifs', 'Traiter des demandes concernant les applications'], 'Incidents et demandes'],
  ['Développer la présence en ligne de l’organisation', ['Participer à la valorisation de l’image de l’organisation sur les médias numériques en tenant compte du cadre juridique et des enjeux économiques', 'Référencer les services en ligne de l’organisation et mesurer leur visibilité', 'Participer à l’évolution d’un site Web exploitant les données de l’organisation'], 'Présence en ligne'],
  ['Travailler en mode projet', ['Analyser les objectifs et les modalités d’organisation d’un projet', 'Planifier les activités', 'Évaluer les indicateurs de suivi d’un projet et analyser les écarts'], 'Mode projet'],
  ['Mettre à disposition des utilisateurs un service informatique', ['Réaliser les tests d’intégration et d’acceptation d’un service', 'Déployer un service', 'Accompagner les utilisateurs dans la mise en place d’un service'], 'Service informatique'],
  ['Organiser son développement professionnel', ['Mettre en place son environnement d’apprentissage personnel', 'Mettre en œuvre des outils et stratégies de veille informationnelle', 'Gérer son identité professionnelle', 'Développer son projet professionnel'], 'Développement professionnel'],
];
// each row: title, article id opened on click, competences covered (1 = first column)
$synthRealisations = [
  'Réalisations en cours de formation' => [
    ['AP C#', 'ap-csharp-slam', [4]],
    ['AP M2L : installation du serveur LAMP', 'm2l-infrastructure', [1, 5]],
    ['TP GLPI', 'glpi-inventory', [1]],
    ['TP Gestion des incidents et des demandes', 'glpi-tickets', [2]],
    ['AP Electronitech', 'electronitech-web', [3, 5]],
    ['AP2 Océane : PHP et SQL', 'ap2-php-sql', [3, 4]],
    ['AP Mediateq C#', 'mediateq-csharp', [2, 4]],
    ['TP CV et empreinte numérique', 'cv-empreinte', [3, 6]],
    ['TP Portfolio avec WordPress', 'portfolio-wordpress', [6]],
  ],
  'Réalisations en cours de stage de première année' => [
    ['Mission 1 : React Native et API', 'react-native-stage', [4, 6]],
    ['Mission 2 : Laravel 12', 'laravel-stage', [1, 3, 4, 5, 6]],
  ],
  'Réalisations en cours de stage de seconde année' => [
    ['Mission 1 : Kadviser, modélisation 3D', 'kadviser-model3d', [4]],
    ['Mission 2 : amélioration du site web Kadviser', 'kadviser-themes', [3, 4, 5]],
  ],
];
// each article / project belongs to one row of the tableau de synthèse: period (row group), row title, competences
$synthPeriods = [['formation', 'Formation'], ['stage1', 'Stage 1re année'], ['stage2', 'Stage 2e année']];
$synthArticleMap = [];
foreach (array_values($synthRealisations) as $p => $rows) {
  foreach ($rows as [$title, $article, $covered]) {
    $synthArticleMap[$article] = ['period' => $synthPeriods[$p][0], 'periodLabel' => $synthPeriods[$p][1], 'row' => $title, 'competences' => $covered];
  }
}

// which réalisations prove each competence (from the tableau de synthèse)
$e5Coverage = array_fill(1, count($synthCompetences), []);
foreach ($synthRealisations as $rows) {
  foreach ($rows as [$title, $article, $covered]) {
    foreach ($covered as $c) $e5Coverage[$c][] = [$title, $article];
  }
}
$e5Covered = count(array_filter($e5Coverage));
$e5Total = array_sum(array_map('count', $synthRealisations));

// articles (fiches) read once: tableau de synthèse panels and table loupe
$articlesJson = json_decode((string) @file_get_contents(dirname(__DIR__) . '/articles.json'), true) ?: [];
// competences of the bloc 1, one by one (panels of the tableau de synthèse, shown when a competence is picked): what each one means, what I did for it in each réalisation
// (the sentence of the "Compétences mobilisées" part of the article) and the other documents that support it
$e5Descriptions = [
  1 => 'Connaître et suivre les ressources informatiques de l’organisation (matériel, logiciels, comptes), contrôler les droits d’accès et assurer la continuité du service.',
  2 => 'Recevoir, suivre et traiter les incidents et les demandes des utilisateurs, y compris les demandes d’évolution d’une application.',
  3 => 'Contribuer à l’image numérique de l’organisation : site web, médias professionnels et visibilité, dans le respect du cadre juridique.',
  4 => 'Analyser les objectifs d’un projet, planifier les tâches et suivre l’avancement avec des outils adaptés (sprints, Kanban, tickets).',
  5 => 'Tester, déployer et accompagner la mise en service d’une application ou d’un service pour ses utilisateurs.',
  6 => 'Se former en continu, mener une veille technologique et gérer son identité professionnelle.',
];
$articleById = array_column($articlesJson, null, 'id');
$e5Done = array_fill(1, count($synthCompetences), []);
foreach ($synthRealisations as $rows) {
  foreach ($rows as [$title, $article, $covered]) {
    $proofs = [];
    foreach ($articleById[$article]['sections'] ?? [] as $part) {
      if (!empty($part['competences'])) $proofs = $part['competences'];
    }
    foreach ($covered as $c) {
      $e5Done[$c][] = ['title' => $title, 'article' => $article, 'period' => $synthArticleMap[$article]['periodLabel'] ?? '', 'proof' => $proofs[(string) $c] ?? ''];
    }
  }
}
// other evidence: attestations (section Atouts, opened in the certificate viewer), documents of the articles
$e5Extras = array_fill(1, count($synthCompetences), []);
$certIndex = 0;
foreach ($certificats as $cert) {
  $groupStart = $certIndex;
  $byComp = [];
  foreach ($cert['docs'] as $k => $doc) {
    foreach ($doc['skills'] as $n) {
      $byComp[$n] ??= ['doc' => $certIndex, 'modules' => []];
      $byComp[$n]['modules'][] = $k + 1;
    }
    $certIndex++;
  }
  ksort($byComp);
  foreach ($byComp as $n => $m) {
    $label = $cert['title'];
    if (count($cert['docs']) > 1) $label .= ' · module' . (count($m['modules']) > 1 ? 's ' : ' ') . implode(', ', $m['modules']);
    $e5Extras[$n][] = ['kind' => 'Attestation', 'label' => $label, 'href' => 'images/certifications/' . $cert['docs'][$m['doc'] - $groupStart]['file'], 'cert' => $m['doc']];
  }
}
foreach ($articlesJson as $item) {
  foreach ($item['documents'] ?? [] as $doc) {
    foreach ($synthArticleMap[$item['id']]['competences'] ?? [] as $n) {
      $e5Extras[$n][] = ['kind' => 'Document', 'label' => ucfirst(preg_replace('/^Télécharger (la |le )?/u', '', $doc['label'])) . ' · ' . ($item['title'] ?? ''), 'href' => $doc['href']];
    }
  }
}
$e5Extras[6][] = ['kind' => 'Veille', 'label' => 'Fiche de veille technologique', 'href' => 'veille-technologique.pdf', 'veille' => 'pdf'];
$e5Extras[6][] = ['kind' => 'Identité pro', 'label' => 'Mon CV', 'href' => 'CVJAMAR-C.pdf'];
$e5Extras[6][] = ['kind' => 'Identité pro', 'label' => 'Profil LinkedIn', 'href' => 'https://www.linkedin.com/in/jamar-carty', 'external' => true];

// ---------- competence pages (one page per competence of the tableau de synthèse) ----------
// one file per competence: c1-gerer-le-patrimoine-informatique.php on the PHP server,
// c1-gerer-le-patrimoine-informatique.html on GitHub Pages (build-static.php defines STATIC_BUILD)
function category_slug(int $n): string
{
    global $synthCompetences;
    $label = strtr(mb_strtolower($synthCompetences[$n - 1][0] ?? '', 'UTF-8'), ['à' => 'a', 'â' => 'a', 'ç' => 'c', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'î' => 'i', 'ï' => 'i', 'ô' => 'o', 'ù' => 'u', 'û' => 'u', 'œ' => 'oe', '’' => '-', "'" => '-']);
    return 'c' . $n . '-' . trim(preg_replace('/[^a-z0-9]+/', '-', $label), '-');
}
function category_url(int $n): string
{
    return category_slug($n) . (defined('STATIC_BUILD') ? '.html' : '.php');
}
function home_url(string $suffix = ''): string
{
    return (defined('STATIC_BUILD') ? './' : 'index.php') . $suffix;
}
