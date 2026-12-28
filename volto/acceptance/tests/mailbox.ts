import type { APIRequestContext } from '@playwright/test';

const getRobotURL = () => {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  return `${process.env.API_PATH || `http://${hostname}:55001/${siteId}`}/RobotRemote`;
};

const runKeyword = async (request: APIRequestContext, name: string) => {
  const response = await request.post(getRobotURL(), {
    headers: { Accept: 'text/xml', 'content-type': 'text/xml' },
    data: `<?xml version="1.0"?><methodCall><methodName>run_keyword</methodName><params><param><value><string>${name}</string></value></param><param><value><array><data></data></array></value></param></params></methodCall>`,
  });
  const body = await response.text();
  const value =
    /<name>return<\/name>\s*<value><(\w+)>([\s\S]*?)<\/\1><\/value>/.exec(body);
  if (!response.ok() || !value) {
    throw new Error(`The keyword ${name} failed: ${body}`);
  }
  return value[1] === 'base64'
    ? Buffer.from(value[2], 'base64').toString('utf8')
    : value[2];
};

/** How many emails the site sent since the test started. */
export const countEmails = async (request: APIRequestContext) =>
  Number(await runKeyword(request, 'get_the_total_amount_of_sent_emails'));

/** The last email that the site sent, with its headers. */
export const getLastEmail = (request: APIRequestContext) =>
  runKeyword(request, 'get_the_last_sent_email');
