import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ThankYou from './ThankYou';

const render = (thankyou: string, submittedData: Record<string, any>) =>
  renderToStaticMarkup(
    <ThankYou
      data={{ success: 'Thanks', thankyou }}
      formfields="<b>fields</b>"
      submittedData={submittedData}
    />,
  );

/* eslint-disable no-template-curly-in-string */
describe('ThankYou', () => {
  it('keeps the markup of the message and of the list of fields', () => {
    expect(render('<i>Hi</i> ${formfields}', {})).toContain(
      '<i>Hi</i> <b>fields</b>',
    );
  });

  it('shows the submitted values as text', () => {
    const html = render('Hi ${name}', { name: '<img src=x onerror=alert(1)>' });
    expect(html).toContain('Hi &lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img');
  });

  it('keeps replacement patterns in the values', () => {
    expect(render('Hi ${name}!', { name: 'US$$ $& 5' })).toContain(
      'Hi US$$ $&amp; 5!',
    );
  });

  it('shows nothing for a field without a value', () => {
    expect(render('Hi ${name}!', { name: undefined })).toContain('Hi !');
  });
});
