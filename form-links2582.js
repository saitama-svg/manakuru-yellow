
const MANAKURU_SUBMISSION_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdFX9iwaqVkyH5_gbZ36buhUopAJFqXWLnCace13n3AZC623w/viewform";
const MANAKURU_REPORT_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSc5iTSriR_tsFEa7VyrvITGMTPfrRD9UwJ6GpIqXvjFt0BsZg/viewform"; // 誤り・不具合報告フォームの回答用URL
(function wireManakuruFormLinks() {
  const isFormUrl = value => /^https:\/\/(?:docs\.google\.com\/forms\/d\/e\/|forms\.gle\/)/i.test(String(value || '').trim());

  const submissionUrl = String(MANAKURU_SUBMISSION_FORM_URL || '').trim();
  document.querySelectorAll('[data-manakuru-submission-form]').forEach(link => {
    if (isFormUrl(submissionUrl)) {
      link.href = submissionUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.formUnconfigured = 'false';
      link.removeAttribute('aria-label');
      link.title = '投稿申請フォームを新しいタブで開きます';
    } else {
      link.href = '#manakuru-submission-form-unconfigured';
      link.dataset.formUnconfigured = 'true';
      link.title = '投稿申請フォームの回答用URLが未設定です';
      link.addEventListener('click', event => {
        event.preventDefault();
        alert('問題集の投稿申請フォームURLがまだ設定されていません。index.html内の MANAKURU_SUBMISSION_FORM_URL に回答用URLを設定してください。');
      });
    }
  });

  const reportUrl = String(MANAKURU_REPORT_FORM_URL || '').trim();
  document.querySelectorAll('[data-manakuru-report-form]').forEach(link => {
    if (isFormUrl(reportUrl)) {
      link.href = reportUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.formUnconfigured = 'false';
      link.removeAttribute('aria-disabled');
      link.textContent = '誤り・不具合を報告する';
      link.title = '誤り・不具合報告フォームを新しいタブで開きます';
    } else {
      link.href = '#manakuru-report-form-unconfigured';
      link.removeAttribute('target');
      link.removeAttribute('rel');
      link.dataset.formUnconfigured = 'true';
      link.setAttribute('aria-disabled', 'true');
      link.textContent = '誤り・不具合報告フォーム（準備中）';
      link.title = '専用の誤り・不具合報告フォームはまだ作成されていません';
      link.addEventListener('click', event => {
        event.preventDefault();
        alert('誤り・不具合報告フォームはまだ作成されていません。専用フォームを作成し、index.html内の MANAKURU_REPORT_FORM_URL に回答用URLを設定してください。投稿申請フォームとは別のフォームです。');
      });
    }
  });
})();
