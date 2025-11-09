const fetch = globalThis.fetch || require('node-fetch');

async function run() {
  const base = 'http://localhost:3000';
  try {
    console.log('Signup...');
    const signupRes = await fetch(`${base}/api/v1/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'devpatient@example.com', password: 'Password123!', role: 'PATIENT', name: 'Dev Patient' }),
    });
    const signupJson = await signupRes.json();
    console.log('SIGNUP STATUS', signupRes.status);
    console.log(JSON.stringify(signupJson, null, 2));

    let access = signupJson?.tokens?.accessToken;
    if (!access) {
      console.log('No access token from signup, trying signin...');
      const signinRes = await fetch(`${base}/api/v1/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone: 'devpatient@example.com', password: 'Password123!' }),
      });
      const signinJson = await signinRes.json();
      console.log('SIGNIN STATUS', signinRes.status);
      console.log(JSON.stringify(signinJson, null, 2));
      access = signinJson?.tokens?.accessToken;
    }

    if (!access) {
      console.error('No access token; aborting upsert/get');
      return;
    }

    console.log('Upsert patient profile...');
    const upsertRes = await fetch(`${base}/api/v1/patients/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${access}` },
      body: JSON.stringify({ name: 'Test Patient Updated', age: 30, sex: 'OTHER', medicalHistory: 'none' }),
    });
    const upsertJson = await upsertRes.json();
    console.log('UPSERT STATUS', upsertRes.status);
    console.log(JSON.stringify(upsertJson, null, 2));

    console.log('Get patient profile...');
    const getRes = await fetch(`${base}/api/v1/patients/profile`, { headers: { Authorization: `Bearer ${access}` } });
    const getJson = await getRes.json();
    console.log('GET STATUS', getRes.status);
    console.log(JSON.stringify(getJson, null, 2));

  } catch (err) {
    console.error('Test error', err);
  }
}

run();
