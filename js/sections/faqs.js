import strings from '../strings.js';

/**
 * Renders the FAQs accordion (all views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('faqs');
  if (!section) return;

  section.textContent = '';
  section.className = 'faqs';

  const title = document.createElement('h2');
  title.className = 'section-title faqs__title';
  title.textContent = strings.faqsTitle;

  section.append(title);

  strings.faqItems.forEach((faq, index) => {
    const details = document.createElement('details');
    details.className = 'faq';
    if (index === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.textContent = faq.q;

    const answer = document.createElement('p');
    answer.className = 'faq__answer';
    answer.textContent = faq.a;

    details.append(summary, answer);
    section.append(details);
  });
}
