// Initialize data storage
let financialRecords = [];
let currentTheme = 'light';

// Navigation between sections
document.querySelectorAll('.nav-btn').forEach(button => {
  button.addEventListener('click', () => {
    const targetId = button.getAttribute('data-target');
    
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
      section.classList.remove('active');
    });
    
    // Show the target section
    document.getElementById(targetId).classList.add('active');
  });
});

// Show/hide record form
document.getElementById('addRecordBtn').addEventListener('click', () => {
  document.getElementById('recordForm').classList.remove('hidden');
});

document.getElementById('cancelRecordBtn').addEventListener('click', () => {
  document.getElementById('recordForm').classList.add('hidden');
  document.getElementById('recordForm').reset();
});

// Handle record form submission
document.getElementById('recordForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  // Get form values
  const description = document.getElementById('recordDescription').value;
  const amount = document.getElementById('recordAmount').value;
  const category = document.getElementById('recordCategory').value;
  const date = document.getElementById('recordDate').value;
  
  // Create record object
  const record = {
    id: Date.now(),
    description,
    amount: parseFloat(amount),
    category,
    date
  };
  
  // Add to records array
  financialRecords.push(record);
  
  // Add to table
  addRecordToTable(record);
  
  // Update stats
  updateStats();
  
  // Clear and hide form
  document.getElementById('recordForm').reset();
  document.getElementById('recordForm').classList.add('hidden');
});

// Function to add record to table
function addRecordToTable(record) {
  const tbody = document.querySelector('#recordsTable tbody');
  const row = tbody.insertRow();
  row.innerHTML = `
    <td>${record.description}</td>
    <td>$${record.amount.toFixed(2)}</td>
    <td>${record.category}</td>
    <td>${record.date}</td>
  `;
}

// Function to update dashboard stats
function updateStats() {
  const total = financialRecords.reduce((sum, r) => sum + r.amount, 0);
  document.getElementById('statsDisplay').textContent = 
    `Total Records: ${financialRecords.length} | Total Spent: $${total.toFixed(2)}`;
}

// Theme toggle
document.getElementById('themeToggleBtn').addEventListener('click', () => {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.body.className = currentTheme + '-theme';
});

// Weird button - does something completely unexpected
let weirdClickCount = 0;
document.getElementById('weirdBtn').addEventListener('click', () => {
  weirdClickCount++;
  
  const weirdActions = [
    // Action 1: Flip everything upside down
    () => {
      document.body.style.transform = 'rotate(180deg)';
      setTimeout(() => { document.body.style.transform = ''; }, 3000);
    },
    // Action 2: Make everything tiny then huge
    () => {
      document.querySelector('main').style.transform = 'scale(0.1)';
      setTimeout(() => {
        document.querySelector('main').style.transform = 'scale(1.5)';
        setTimeout(() => {
          document.querySelector('main').style.transform = '';
        }, 1000);
      }, 1000);
    },
    // Action 3: Scatter nav buttons randomly
    () => {
      const buttons = document.querySelectorAll('.nav-btn');
      buttons.forEach(btn => {
        btn.style.position = 'relative';
        btn.style.left = (Math.random() * 200 - 100) + 'px';
        btn.style.top = (Math.random() * 100 - 50) + 'px';
      });
      setTimeout(() => {
        buttons.forEach(btn => {
          btn.style.position = '';
          btn.style.left = '';
          btn.style.top = '';
        });
      }, 3000);
    },
    // Action 4: Spin the sections
    () => {
      const sections = document.querySelectorAll('.section');
      sections.forEach((section, i) => {
        section.style.transition = 'transform 2s ease';
        section.style.transform = `rotate(${720 * (i + 1)}deg)`;
        setTimeout(() => {
          section.style.transform = '';
        }, 2000);
      });
    },
    // Action 5: Make the page bounce
    () => {
      document.body.style.animation = 'bounce 0.5s ease 6';
    },
    // Action 6: Random color explosion
    () => {
      const colors = ['#ff0080', '#00ff80', '#8000ff', '#ff8000', '#00ffff', '#ffff00'];
      const everything = document.querySelectorAll('*');
      everything.forEach(el => {
        el.style.transition = 'all 0.5s';
        el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        el.style.color = colors[Math.floor(Math.random() * colors.length)];
      });
      setTimeout(() => {
        location.reload();
      }, 3000);
    }
  ];
  
  // Pick a random weird action
  const randomAction = weirdActions[Math.floor(Math.random() * weirdActions.length)];
  randomAction();
  
  // Easter egg: After 5 clicks, something REALLY weird happens
  if (weirdClickCount === 5) {
    alert(' You found the secret! Watch this... ');
    const message = document.createElement('div');
    message.textContent = ' PARTY MODE ACTIVATED ';
    message.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 3rem;
      font-weight: bold;
      color: white;
      background: rgba(0,0,0,0.8);
      padding: 2rem;
      border-radius: 20px;
      z-index: 9999;
      animation: pulse 1s infinite;
    `;
    document.body.appendChild(message);
    document.body.style.animation = 'rainbow 2s infinite';
    setTimeout(() => {
      message.remove();
      document.body.style.animation = '';
      weirdClickCount = 0;
    }, 5000);
  }
});

// Import JSON
document.getElementById('importSubmit').addEventListener('click', () => {
  const fileInput = document.getElementById('importFile');
  const file = fileInput.files[0];
  
  if (!file) {
    alert('Please select a file first!');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      financialRecords = imported;
      
      // Clear and rebuild table
      const tbody = document.querySelector('#recordsTable tbody');
      tbody.innerHTML = '';
      financialRecords.forEach(record => addRecordToTable(record));
      
      // Update stats
      updateStats();
      
      alert('Import successful!');
    } catch (error) {
      alert('Error importing file: ' + error.message);
    }
  };
  reader.readAsText(file);
});

// Export JSON
document.getElementById('exportSubmit').addEventListener('click', () => {
  if (financialRecords.length === 0) {
    alert('No records to export!');
    return;
  }
  
  const dataStr = JSON.stringify(financialRecords, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = 'finance-records.json';
  a.click();
  
  URL.revokeObjectURL(url);
});

// Initialize on page load
updateStats();