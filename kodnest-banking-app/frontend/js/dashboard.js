const profileCid = document.getElementById('profileCid');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const logoutBtn = document.getElementById('logoutBtn');
const logoutMessage = document.getElementById('logoutMessage');
const checkBalanceBtn = document.getElementById('checkBalanceBtn');
const balanceInfo = document.getElementById('balanceInfo');
const sendMoneyForm = document.getElementById('sendMoneyForm');
const sendMoneyMessage = document.getElementById('sendMoneyMessage');
const loadHistoryBtn = document.getElementById('loadHistoryBtn');
const transactionList = document.getElementById('transactionList');
const balanceDisplay = document.getElementById('balanceDisplay');
const generateTokenBtn = document.getElementById('generateTokenBtn');
const currentTokenDisplay = document.getElementById('currentTokenDisplay');

async function fetchProfile() {
  try {
    const response = await fetch('/api/me');
    if (!response.ok) {
      window.location.href = 'login.html';
      return;
    }
    const data = await response.json();
    if (profileCid) profileCid.textContent = data.user.cid;
    if (profileName) profileName.textContent = data.user.cname;
    if (profileEmail) profileEmail.textContent = data.user.email;
    if (transactionList) loadTransactionHistory();
  } catch (err) {
    window.location.href = 'login.html';
  }
}

if (profileCid) {
  fetchProfile();
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    if (!logoutMessage) return;
    logoutMessage.textContent = '';
    logoutMessage.className = 'text-sm px-4 pb-2 min-h-[1.25rem]';
    logoutMessage.classList.remove('text-red-600', 'text-emerald-600');
    try {
      const response = await fetch('/api/logout', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        logoutMessage.textContent = data.message || 'Logout failed.';
        logoutMessage.classList.add('text-red-600');
        return;
      }
      logoutMessage.textContent = data.message || 'Logged out.';
      logoutMessage.classList.add('text-emerald-600');
      setTimeout(() => { window.location.href = 'login.html'; }, 800);
    } catch {
      logoutMessage.textContent = 'Network error. Please try again.';
      logoutMessage.classList.add('text-red-600');
    }
  });
}

if (checkBalanceBtn) {
  checkBalanceBtn.addEventListener('click', async () => {
    if (balanceInfo) {
      balanceInfo.textContent = '';
      balanceInfo.className = 'text-sm min-h-[1.25rem]';
      balanceInfo.classList.remove('text-red-600', 'text-emerald-600');
    }
    if (balanceDisplay) balanceDisplay.textContent = '—';
    checkBalanceBtn.disabled = true;
    try {
      const tokenResponse = await fetch('/api/generate-token', { method: 'POST' });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok) {
        if (balanceInfo) {
          balanceInfo.textContent = tokenData.message || 'Could not generate token.';
          balanceInfo.classList.add('text-red-600');
        }
        checkBalanceBtn.disabled = false;
        return;
      }
      const token = tokenData.token;
      const validateResponse = await fetch('/api/validate-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const validateData = await validateResponse.json();
      if (!validateResponse.ok) {
        if (balanceInfo) {
          balanceInfo.textContent = validateData.message || 'Token validation failed.';
          balanceInfo.classList.add('text-red-600');
        }
        checkBalanceBtn.disabled = false;
        return;
      }
      if (balanceDisplay) balanceDisplay.textContent = '₹' + Number(validateData.balance).toFixed(2);
      if (balanceInfo) {
        balanceInfo.textContent = 'Balance updated.';
        balanceInfo.classList.add('text-emerald-600');
      }
    } catch (err) {
      if (balanceInfo) {
        balanceInfo.textContent = 'Network error. Please try again.';
        balanceInfo.classList.add('text-red-600');
      }
    } finally {
      checkBalanceBtn.disabled = false;
    }
  });
}

if (sendMoneyForm) {
  sendMoneyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    sendMoneyMessage.textContent = '';
    sendMoneyMessage.className = 'text-sm mb-2 min-h-[1.25rem]';
    sendMoneyMessage.classList.remove('text-red-600', 'text-emerald-600');
    const receiverCid = document.getElementById('receiverCid').value.trim();
    const amount = document.getElementById('amount').value;
    try {
      const response = await fetch('/api/send-money', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverCid, amount }),
      });
      const data = await response.json();
      if (!response.ok) {
        sendMoneyMessage.textContent = data.message || 'Transfer failed.';
        sendMoneyMessage.classList.add('text-red-600');
        return;
      }
      sendMoneyMessage.textContent = data.message || 'Transfer successful. New balance: ₹' + data.senderBalance;
      sendMoneyMessage.classList.add('text-emerald-600');
      sendMoneyForm.reset();
      if (transactionList && loadHistoryBtn) loadTransactionHistory();
    } catch {
      sendMoneyMessage.textContent = 'Network error. Please try again.';
      sendMoneyMessage.classList.add('text-red-600');
    }
  });
}

async function loadTransactionHistory() {
  if (!transactionList) return;
  transactionList.innerHTML = '';
  try {
    const response = await fetch('/api/transactions');
    if (!response.ok) {
      transactionList.innerHTML = '<p class="px-6 py-4 text-sm text-red-600">Could not load history. Please login again.</p>';
      return;
    }
    const data = await response.json();
    const transactions = data.transactions || [];
    if (transactions.length === 0) {
      transactionList.innerHTML = '<p class="px-6 py-4 text-sm text-slate-500">No transactions yet.</p>';
      return;
    }
    const table = document.createElement('table');
    table.className = 'w-full text-left border-collapse';
    table.innerHTML = `
      <thead>
        <tr class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
          <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date / Time</th>
          <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
          <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">From</th>
          <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">To</th>
          <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 dark:divide-slate-800"></tbody>
    `;
    const tbody = table.querySelector('tbody');
    const myCid = profileCid ? profileCid.textContent : '';
    transactions.forEach((t) => {
      const date = new Date(t.createdAt).toLocaleString();
      const isSent = t.fromCid === myCid;
      const type = isSent ? 'Sent' : 'Received';
      const row = document.createElement('tr');
      row.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors';
      const badgeClass = isSent ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      row.innerHTML = `
        <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${date}</td>
        <td class="px-6 py-4"><span class="px-2 py-1 text-[10px] font-black uppercase rounded tracking-wider ${badgeClass}">${type}</span></td>
        <td class="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">${t.fromCid}</td>
        <td class="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">${t.toCid}</td>
        <td class="px-6 py-4 text-sm font-bold text-right ${isSent ? 'text-slate-900 dark:text-white' : 'text-emerald-600'}">${isSent ? '-' : '+'}₹${Number(t.amount).toFixed(2)}</td>
      `;
      tbody.appendChild(row);
    });
    transactionList.appendChild(table);
  } catch (err) {
    transactionList.innerHTML = '<p class="px-6 py-4 text-sm text-red-600">Network error loading history.</p>';
  }
}

if (loadHistoryBtn) {
  loadHistoryBtn.addEventListener('click', loadTransactionHistory);
}

if (generateTokenBtn && currentTokenDisplay) {
  generateTokenBtn.addEventListener('click', async () => {
    currentTokenDisplay.textContent = '…';
    generateTokenBtn.disabled = true;
    try {
      const response = await fetch('/api/generate-token', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        currentTokenDisplay.textContent = 'Error';
        generateTokenBtn.disabled = false;
        return;
      }
      currentTokenDisplay.textContent = data.token || '—';
    } catch {
      currentTokenDisplay.textContent = 'Error';
    } finally {
      generateTokenBtn.disabled = false;
    }
  });
}
