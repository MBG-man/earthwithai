interface NewsletterEnv {
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
}

interface PagesFunctionContext {
  request: Request;
  env: NewsletterEnv;
}

const JSON_HEADERS = {
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json; charset=UTF-8',
};

function jsonResponse(body: Record<string, boolean | string>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function readForm(request: Request): Promise<Record<string, string>> {
  const contentType = request.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const payload = (await request.json()) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(payload).map(([key, value]) => [key, typeof value === 'string' ? value : ''])
    );
  }

  const formData = await request.formData();
  return Object.fromEntries(
    [...formData.entries()].map(([key, value]) => [key, typeof value === 'string' ? value : ''])
  );
}

export const onRequest = async ({ request, env }: PagesFunctionContext): Promise<Response> => {
  if (request.method !== 'POST') {
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405);
  }

  let form: Record<string, string>;
  try {
    form = await readForm(request);
  } catch {
    return jsonResponse({ success: false, message: 'Please enter a valid email address.' }, 400);
  }

  // Quietly accept obvious honeypot submissions without sending them to Brevo.
  if (form.website) {
    return jsonResponse({
      success: true,
      message: 'You have been added to the list.',
    });
  }

  const email = (form.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return jsonResponse({ success: false, message: 'Please enter a valid email address.' }, 400);
  }

  const listId = Number(env.BREVO_LIST_ID);
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey || !Number.isSafeInteger(listId) || listId < 1) {
    console.error('Brevo newsletter configuration is incomplete.');
    return jsonResponse(
      {
        success: false,
        message: 'Newsletter signup is temporarily unavailable. Please try again later.',
      },
      503
    );
  }

  try {
    const brevoResponse = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email,
        listIds: [listId],
        updateEnabled: true,
      }),
    });

    if (!brevoResponse.ok) {
      console.error('Brevo rejected a newsletter subscription.', brevoResponse.status);
      return jsonResponse(
        { success: false, message: 'We could not start the subscription. Please try again.' },
        502
      );
    }

    return jsonResponse({
      success: true,
      message: 'You are on the list. We will let you know when the first brief is ready.',
    });
  } catch (error) {
    console.error('Brevo newsletter request failed.', error);
    return jsonResponse(
      { success: false, message: 'We could not start the subscription. Please try again.' },
      502
    );
  }
};
