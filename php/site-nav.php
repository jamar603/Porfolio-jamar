<?php
// Site header shared by the home page and the 6 competence pages.
//   $navBase: '' on the home page (links to its sections), home_url() on the other pages
//   $navCurrent: number of the competence page shown (0 on the home page)
$navBase = $navBase ?? '';
$navCurrent = $navCurrent ?? 0;
?>
<nav>
  <div class="container">
    <a class="logo" href="<?= $navBase === '' ? '#top' : e(home_url()) ?>" aria-label="Jamar Carty, retour à l’accueil"><img class="logo-mark" src="logo-jc.svg" alt=""><span><span class="neon-name">Jamar</span> <span class="neon-name">Carty</span></span></a>
    <button class="nav-menu-toggle" type="button" aria-expanded="false" aria-controls="siteNavLinks">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>
      <span class="menu-toggle-label">Menu</span>
    </button>
    <div class="site-menu" id="siteNavLinks">
      <ul class="menu-list">
        <li class="menu-group" data-group="e5">
          <button type="button" class="menu-top" aria-expanded="false" aria-controls="menu-e5">Épreuve E5<svg class="menu-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="menu-panel" id="menu-e5">
          <p class="menu-panel-k">Épreuve E5 · bloc 1</p>
          <a href="<?= $navBase ?>#epreuve-e5" data-t="epreuve-e5"><span class="menu-ico" style="--c:var(--indigo)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><span class="menu-txt"><strong>Modalités</strong><small>Déroulé de l’oral, dossier, plan</small></span></a>
          <a href="<?= $navBase ?>#synthese" data-t="synthese"><span class="menu-ico" style="--c:var(--amber)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg></span><span class="menu-txt"><strong>Tableau de synthèse</strong><small>Réalisations × compétences</small></span></a>
          <a href="<?= $navBase ?>#conclusion" data-t="conclusion"><span class="menu-ico" style="--c:var(--green)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg></span><span class="menu-txt"><strong>Conclusion</strong><small>Bilan et message au jury</small></span></a>
          <?php if ($navBase === ''): ?><button type="button" class="menu-present" data-present-start><?php else: ?><a class="menu-present" href="<?= e(home_url('#presentation')) ?>"><?php endif; ?><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Lancer le mode présentation<kbd>P</kbd><?= $navBase === '' ? '</button>' : '</a>' ?>

          </div>
        </li>
        <li class="menu-group" data-group="parcours">
          <button type="button" class="menu-top" aria-expanded="false" aria-controls="menu-parcours">Parcours<svg class="menu-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="menu-panel" id="menu-parcours">
          <p class="menu-panel-k">Mon parcours</p>
          <a href="<?= $navBase ?>#profil" data-t="profil"><span class="menu-ico" style="--c:var(--indigo)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/></svg></span><span class="menu-txt"><strong>Profil</strong><small>Qui je suis, mon objectif</small></span></a>
          <a href="<?= $navBase ?>#formation" data-t="formation"><span class="menu-ico" style="--c:var(--coral)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/></svg></span><span class="menu-txt"><strong>Formation</strong><small>BTS SIO SLAM, ICOF puis AFIP</small></span></a>
          <a href="<?= $navBase ?>#motivation" data-t="motivation"><span class="menu-ico" style="--c:var(--green)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg></span><span class="menu-txt"><strong>Motivation</strong><small>Ce qui me fait avancer</small></span></a>
          <a href="<?= $navBase ?>#experience" data-t="experience"><span class="menu-ico" style="--c:var(--amber)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span><span class="menu-txt"><strong>Expérience</strong><small>Stages et missions</small></span></a>
          </div>
        </li>
        <li class="menu-group" data-group="realisations">
          <button type="button" class="menu-top" aria-expanded="false" aria-controls="menu-realisations">Réalisations<svg class="menu-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="menu-panel" id="menu-realisations">
          <p class="menu-panel-k">Mes réalisations</p>
          <a href="<?= $navBase ?>#projets" data-t="projets"><span class="menu-ico" style="--c:var(--mint)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg></span><span class="menu-txt"><strong>Projets</strong><small>Les réalisations principales</small></span></a>
          <a href="<?= $navBase ?>#articles" data-t="articles"><span class="menu-ico" style="--c:var(--coral)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14.5"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20M8 7h8M8 11h8"/></svg></span><span class="menu-txt"><strong>Articles & TP</strong><small>13 fiches détaillées avec captures</small></span></a>
          </div>
        </li>
        <li class="menu-group" data-group="categories">
          <button type="button" class="menu-top" aria-expanded="false" aria-controls="menu-categories">Catégories<svg class="menu-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="menu-panel menu-panel-cats" id="menu-categories">
          <p class="menu-panel-k">Tableau de synthèse · 6 compétences</p>
<?php foreach ($synthCompetences as $navI => [$navLabel, $navSkills, $navShort]): $navC = $navI + 1; ?>
          <a href="<?= e(category_url($navC)) ?>"<?= $navCurrent === $navC ? ' class="active" aria-current="page"' : '' ?>><span class="menu-ico menu-ico-c" style="--c:var(--amber)" aria-hidden="true">C<?= $navC ?></span><span class="menu-txt"><strong><?= e($navLabel) ?></strong><small><?= count($e5Done[$navC]) ?> réalisation<?= count($e5Done[$navC]) > 1 ? 's' : '' ?></small></span></a>
<?php endforeach; ?>
          </div>
        </li>
        <li class="menu-group" data-group="profil-pro">
          <button type="button" class="menu-top" aria-expanded="false" aria-controls="menu-profil-pro">Compétences<svg class="menu-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="menu-panel" id="menu-profil-pro">
          <p class="menu-panel-k">Compétences et veille</p>
          <a href="<?= $navBase ?>#competences" data-t="competences"><span class="menu-ico" style="--c:var(--indigo)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18M7 15l4-5 3 3 5-7"/></svg></span><span class="menu-txt"><strong>Compétences techniques</strong><small>Langages, frameworks, outils</small></span></a>
          <a href="<?= $navBase ?>#atouts" data-t="atouts"><span class="menu-ico" style="--c:var(--mint)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/></svg></span><span class="menu-txt"><strong>Atouts & certificats</strong><small>Qualités, langues, attestations</small></span></a>
          <a href="<?= $navBase ?>#veille" data-t="veille"><span class="menu-ico" style="--c:var(--amber)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 7v4l3 2"/></svg></span><span class="menu-txt"><strong>Veille technologique</strong><small>Inoreader, sources suivies</small></span></a>
          </div>
        </li>
      </ul>
      <div class="menu-end">
        <a class="menu-social" href="https://www.linkedin.com/in/jamar-carty" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn de Jamar Carty" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg><span>LinkedIn</span></a>
        <a class="menu-social" href="https://github.com/jamar603" target="_blank" rel="noopener noreferrer" aria-label="GitHub de Jamar Carty" title="GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 8.36 22.91c.58.1.79-.25.79-.56v-2.02c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.68 1.24 3.33.95.1-.74.4-1.24.73-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.17a10.9 10.9 0 0 1 5.74 0c2.19-1.48 3.15-1.17 3.15-1.17.62 1.58.23 2.75.11 3.04.73.8 1.18 1.82 1.18 3.08 0 4.41-2.68 5.38-5.24 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg><span>GitHub</span></a>
        <a class="menu-social menu-social-ino" href="https://www.inoreader.com/" target="_blank" rel="noopener" data-veille="inoreader" aria-label="Inoreader : mon outil de veille" title="Inoreader · ma veille"><img src="images/logo-inoreader-icon.svg" alt="" width="18" height="18"><span>Inoreader</span></a>
        <a class="menu-cta" href="<?= $navBase ?>#contact" data-t="contact">Contact<span aria-hidden="true">→</span></a>
      </div>
    </div>
  </div>
</nav>
