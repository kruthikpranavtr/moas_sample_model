// Utility functions
function toggleVisibility(inputId, icon) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.remove('fa-eye');
    icon.classList.add('fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.remove('fa-eye-slash');
    icon.classList.add('fa-eye');
  }
}

function showAlert(elementId, message, type = 'danger') {
  const alertEl = document.getElementById(elementId);
  if (alertEl) {
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
    alertEl.style.display = 'block';
    setTimeout(() => { alertEl.style.display = 'none'; }, 5000);
  } else {
    alert(message);
  }
}

// Global Mock Data
const defaultJobs = [
  { id: 1, title: 'Software Engineer', company: 'Google', location: 'Bangalore, India', type: 'Full Time', exp: '2-4 Yrs', salary: '₹18 - 28 LPA', posted: '2 hours ago', skills: ['Java', 'Python', 'React'] },
  { id: 2, title: 'Frontend Developer', company: 'Amazon', location: 'Hyderabad, India', type: 'Full Time', exp: '1-3 Yrs', salary: '₹12 - 20 LPA', posted: '4 hours ago', skills: ['JavaScript', 'React', 'HTML'] },
  { id: 3, title: 'Data Analyst', company: 'Microsoft', location: 'Noida, India', type: 'Hybrid', exp: '2-4 Yrs', salary: '₹10 - 16 LPA', posted: '6 hours ago', skills: ['SQL', 'Excel', 'Python'] },
  { id: 4, title: 'Product Manager', company: 'Flipkart', location: 'Bangalore, India', type: 'Full Time', exp: '3-6 Yrs', salary: '₹20 - 35 LPA', posted: '1 day ago', skills: ['Product Strategy', 'Analytics'] }
];

const defaultCompanies = [
  { id: 1, name: 'Google', industry: 'Internet Services & Products', location: 'Mountain View, CA, USA', rating: '4.6', employees: '1,25,000+', openJobs: 312, logo: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg' },
  { id: 2, name: 'Microsoft', industry: 'Software & Services', location: 'Redmond, WA, USA', rating: '4.5', employees: '2,21,000+', openJobs: 276, logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg' },
  { id: 3, name: 'Amazon', industry: 'E-commerce, Retail', location: 'Seattle, WA, USA', rating: '4.2', employees: '15,00,000+', openJobs: 1042, logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
  { id: 4, name: 'Flipkart', industry: 'E-commerce', location: 'Bengaluru, India', rating: '4.1', employees: '25,000+', openJobs: 198, logo: 'https://cdn.iconscout.com/icon/free/png-256/flipkart-226594.png' }
];

const defaultApplications = [
  { id: 101, jobId: 1, status: 'Under Review', appliedDate: '20 May 2024' },
  { id: 102, jobId: 2, status: 'Shortlisted', appliedDate: '18 May 2024' },
  { id: 103, jobId: 3, status: 'Applied', appliedDate: '15 May 2024' }
];

const defaultAlerts = [
  { id: 1, keyword: 'Software Developer', location: 'Bangalore, India', type: 'Full Time', salary: '₹6 - 15 LPA', active: true, frequency: 'Daily' },
  { id: 2, keyword: 'Product Designer', location: 'Remote', type: 'Full Time', salary: '₹5 - 12 LPA', active: true, frequency: 'Daily' },
  { id: 3, keyword: 'Marketing Executive', location: 'Mumbai, India', type: 'Full Time', salary: '₹3 - 6 LPA', active: false, frequency: 'Weekly' }
];

const defaultResumes = [
  { id: 1, name: 'Arun Kumar - Software Developer.docx', date: '20 May 2024, 10:30 AM', size: '245 KB', isPrimary: true },
  { id: 2, name: 'Arun Kumar - Full Stack Developer.pdf', date: '10 Apr 2024, 09:15 AM', size: '198 KB', isPrimary: false }
];

// Initialize Local Storage
if (!localStorage.getItem('moas_jobs')) localStorage.setItem('moas_jobs', JSON.stringify(defaultJobs));
if (!localStorage.getItem('moas_apps')) localStorage.setItem('moas_apps', JSON.stringify(defaultApplications));
if (!localStorage.getItem('moas_alerts')) localStorage.setItem('moas_alerts', JSON.stringify(defaultAlerts));
if (!localStorage.getItem('moas_resumes')) localStorage.setItem('moas_resumes', JSON.stringify(defaultResumes));

// Authentication Guard
function checkAuth() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const protectedPages = ['home.html', 'find-jobs.html', 'post-job.html', 'companies.html', 'settings.html', 'job-alerts.html', 'messages.html', 'my-applications.html', 'profile.html', 'resume.html'];
  const isAuthenticated = localStorage.getItem('moas_auth') === 'true';

  if (protectedPages.includes(currentPage) && !isAuthenticated) {
    window.location.href = 'index.html';
    return false;
  }
  
  if ((currentPage === 'index.html' || currentPage === 'register.html' || currentPage === 'otp.html') && isAuthenticated) {
    window.location.href = 'home.html';
    return false;
  }

  // Dashboard Setup
  if (isAuthenticated && protectedPages.includes(currentPage)) {
    const nameDisplays = document.querySelectorAll('.userNameDisplay');
    const storedName = localStorage.getItem('moas_user_name') || 'User';
    nameDisplays.forEach(el => el.textContent = storedName.split(' ')[0]);

    // Active Navigation Highlighting
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    navLinks.forEach(link => {
      const linkHref = link.getAttribute('href');
      if (linkHref === currentPage) link.classList.add('active');
      else link.classList.remove('active');
    });

    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('moas_auth');
        window.location.replace('index.html');
      });
    });
  }
  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!checkAuth()) return;

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const jobs = JSON.parse(localStorage.getItem('moas_jobs')) || [];
  const applications = JSON.parse(localStorage.getItem('moas_apps')) || [];
  const alerts = JSON.parse(localStorage.getItem('moas_alerts')) || [];
  const resumes = JSON.parse(localStorage.getItem('moas_resumes')) || [];

  // --- LOGIN / REGISTER / OTP (Same as before) ---
  if (currentPage === 'index.html') {
    const loginForm = document.getElementById('loginForm');
    const toggleBtn = document.getElementById('togglePassword');
    if (toggleBtn) toggleBtn.addEventListener('click', function() { toggleVisibility('password', this); });
    
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (email && password) {
        if (password === 'wrong') {
          showAlert('loginAlert', 'Invalid credentials. Please try again.');
        } else {
          localStorage.setItem('moas_auth', 'true');
          if (!localStorage.getItem('moas_user_name')) localStorage.setItem('moas_user_name', email.split('@')[0]);
          window.location.href = 'home.html';
        }
      }
    });
  }

  if (currentPage === 'register.html') {
    document.getElementById('registerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      if (password !== confirmPassword) {
        showAlert('registerAlert', 'Passwords do not match.');
        return;
      }
      
      // Generate random 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      
      localStorage.setItem('moas_temp_reg', JSON.stringify({
        fullName: document.getElementById('fullName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        otp: generatedOtp
      }));
      
      alert(`Registration successful.\n\nYour OTP is: ${generatedOtp}\n\nPlease enter this on the next screen.`);
      window.location.href = 'otp.html';
    });
  }

  if (currentPage === 'otp.html') {
    const tempReg = JSON.parse(localStorage.getItem('moas_temp_reg'));
    if (tempReg && tempReg.phone) {
      document.getElementById('displayPhone').textContent = `+91 ${tempReg.phone.substring(0, 2)}****${tempReg.phone.substring(6)}`;
    }
    const inputs = document.querySelectorAll('.otp-input');
    inputs.forEach((input, index) => {
      input.addEventListener('input', (e) => { if (e.target.value.length === 1 && index < inputs.length - 1) inputs[index + 1].focus(); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && e.target.value === '' && index > 0) inputs[index - 1].focus(); });
    });
    
    document.getElementById('otpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      let otpEntered = Array.from(inputs).map(i => i.value).join('');
      if (otpEntered.length < 6) return showAlert('otpAlert', 'Please enter the 6-digit OTP.');
      
      // Check against generated OTP (or fallback to 123456 just in case)
      const validOtp = tempReg?.otp || '123456';
      
      if (otpEntered === validOtp) {
        alert('OTP verified successfully.');
        if (tempReg) localStorage.setItem('moas_user_name', tempReg.fullName);
        localStorage.setItem('moas_auth', 'true');
        window.location.href = 'home.html';
      } else {
        showAlert('otpAlert', 'Invalid OTP. Please enter the correct OTP.');
      }
    });
    
    document.getElementById('resendBtn').addEventListener('click', () => {
       const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
       if(tempReg) {
          tempReg.otp = newOtp;
          localStorage.setItem('moas_temp_reg', JSON.stringify(tempReg));
       }
       alert(`A new OTP has been generated: ${newOtp}`);
       showAlert('otpAlert', 'A new OTP has been sent.', 'success'); 
    });
  }

  // --- GLOBAL EVENT DELEGATION (Modal, Apply Job) ---
  document.body.addEventListener('click', (e) => {
    // Apply Job
    if (e.target.classList.contains('apply-job-btn')) {
       const jobId = e.target.getAttribute('data-id');
       // Check if already applied
       if (applications.find(a => a.jobId == jobId)) {
          alert('You have already applied for this job.');
          return;
       }
       // Process application
       const newApp = {
          id: Date.now(),
          jobId: parseInt(jobId),
          status: 'Applied',
          appliedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
       };
       applications.push(newApp);
       localStorage.setItem('moas_apps', JSON.stringify(applications));
       alert('Application submitted successfully!');
       
       // Close modal if open
       document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
    }

    // View Job Modal
    if (e.target.classList.contains('view-job-btn')) {
      const jobId = e.target.getAttribute('data-id');
      const job = jobs.find(j => j.id == jobId);
      if (job) {
        const modal = document.getElementById('jobModal');
        if (modal) {
           document.getElementById('modalJobTitle').textContent = job.title;
           document.getElementById('modalCompanyName').textContent = job.company;
           document.getElementById('modalJobLocation').textContent = job.location;
           document.getElementById('modalJobSalary').textContent = job.salary;
           document.getElementById('modalJobExp').textContent = job.exp;
           modal.querySelector('.apply-job-btn').setAttribute('data-id', job.id);
           modal.style.display = 'flex';
        }
      }
    }

    if (e.target.classList.contains('modal-close') || e.target.classList.contains('modal-overlay')) {
       document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
    }
  });

  // --- JOB CARD RENDERER ---
  function createJobCardHTML(job) {
    return `
      <div class="job-card">
        <div style="width: 50px; height: 50px; background: #f0f5fa; border-radius: 8px; display:flex; align-items:center; justify-content:center; font-size:1.5rem; color:var(--primary-color); font-weight:bold;">
          ${job.company.charAt(0)}
        </div>
        <div class="job-card-main">
          <div class="job-card-header">
            <div>
              <h3 class="job-title" style="font-size: 1.1rem;">${job.title}</h3>
              <p class="company-name" style="font-size: 0.9rem;">${job.company}</p>
              <div class="job-meta" style="margin-top: 0.5rem;">
                <span><i class="fa-solid fa-location-dot"></i> ${job.location}</span>
                <span><i class="fa-solid fa-briefcase"></i> ${job.exp}</span>
              </div>
            </div>
            <div style="text-align: right;">
              <div class="salary">${job.salary}</div>
              <p style="color:var(--text-muted); font-size:0.8rem; margin-top:0.3rem;">Posted ${job.posted}</p>
            </div>
          </div>
          <div class="job-tags">
            ${job.skills.map(skill => `<span class="job-badge">${skill}</span>`).join('')}
          </div>
          <div style="margin-top: 1.5rem; display: flex; gap: 1rem; align-items:center;">
             <button class="btn-primary view-job-btn" style="padding: 0.5rem 1.5rem; width: auto;" data-id="${job.id}">View Details</button>
             <button class="btn-primary apply-job-btn" style="padding: 0.5rem 1.5rem; width: auto; background: var(--secondary-color);" data-id="${job.id}">Apply Now</button>
          </div>
        </div>
      </div>
    `;
  }

  // --- PAGE SPECIFIC LOGIC ---

  // FIND JOBS
  if (currentPage === 'find-jobs.html') {
    document.getElementById('jobsList').innerHTML = jobs.map(createJobCardHTML).join('');
  }

  // HOME
  if (currentPage === 'home.html') {
    const recJobs = document.getElementById('recommendedJobsList');
    if(recJobs) {
       recJobs.innerHTML = jobs.slice(0, 3).map(job => `
        <div class="job-list-item">
          <div style="width: 40px; height: 40px; background: #f0f5fa; border-radius: 8px; display:flex; align-items:center; justify-content:center; color:var(--primary-color); font-weight:bold;">${job.company.charAt(0)}</div>
          <div class="job-details">
            <h4 class="job-title">${job.title}</h4>
            <div class="company-name">${job.company}</div>
          </div>
          <button class="btn-primary view-job-btn" style="padding: 0.3rem 0.8rem; font-size:0.8rem; width:auto;" data-id="${job.id}">View</button>
        </div>
      `).join('');
    }
  }

  // POST JOB
  if (currentPage === 'post-job.html') {
    document.getElementById('postJobForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const newJob = {
        id: Date.now(),
        title: document.getElementById('pjTitle').value,
        company: 'Your Company',
        location: document.getElementById('pjLocation').value,
        type: document.getElementById('pjType').value,
        exp: document.getElementById('pjExp').value,
        salary: document.getElementById('pjSalary').value,
        posted: 'Just now',
        skills: document.getElementById('pjSkills').value.split(',').map(s => s.trim())
      };
      jobs.unshift(newJob);
      localStorage.setItem('moas_jobs', JSON.stringify(jobs));
      showAlert('postJobAlert', 'Job posted successfully.', 'success');
      e.target.reset();
    });
  }

  // MY APPLICATIONS
  if (currentPage === 'my-applications.html') {
    const appsList = document.getElementById('applicationsList');
    if (appsList) {
       if (applications.length === 0) {
          appsList.innerHTML = `<p style="color:var(--text-muted); padding:2rem; text-align:center;">You haven't applied to any jobs yet.</p>`;
       } else {
          appsList.innerHTML = applications.map(app => {
             const job = jobs.find(j => j.id === app.jobId);
             if (!job) return '';
             let statusClass = app.status.toLowerCase().replace(' ', '-');
             return `
               <div class="job-card" style="align-items:center;">
                  <div style="width: 45px; height: 45px; background: #f0f5fa; border-radius: 8px; display:flex; align-items:center; justify-content:center; font-size:1.2rem; color:var(--primary-color); font-weight:bold;">${job.company.charAt(0)}</div>
                  <div class="job-card-main">
                     <h3 class="job-title" style="margin-bottom:0;">${job.title}</h3>
                     <p class="company-name" style="margin:0;">${job.company} • ${job.location}</p>
                  </div>
                  <div style="text-align:center; min-width: 120px;">
                     <span class="app-status ${statusClass}">${app.status}</span>
                  </div>
                  <div style="color:var(--text-muted); font-size:0.85rem; text-align:right; min-width:100px;">
                     Applied On<br>${app.appliedDate}
                  </div>
                  <div style="margin-left:1.5rem;">
                     <button class="btn-primary view-job-btn" style="padding: 0.4rem 1rem; width:auto; background:transparent; border:1px solid var(--primary-color); color:var(--primary-color);" data-id="${job.id}">View Details</button>
                  </div>
               </div>
             `;
          }).join('');
       }
    }
  }

  // JOB ALERTS
  if (currentPage === 'job-alerts.html') {
     const alertsList = document.getElementById('alertsList');
     if (alertsList) {
        alertsList.innerHTML = alerts.map(alert => `
           <div class="job-list-item" style="padding: 1.5rem; border:1px solid var(--border-color); border-radius:12px; margin-bottom:1rem; align-items:center;">
              <div style="width: 45px; height: 45px; background: #eef2ff; border-radius: 50%; display:flex; align-items:center; justify-content:center; color:#4f46e5; font-size:1.2rem;">
                 <i class="fa-solid fa-code"></i>
              </div>
              <div class="job-details">
                 <h3 style="color:var(--secondary-color); font-size:1.1rem; margin-bottom:0.3rem;">
                    ${alert.keyword} 
                    <span class="job-badge" style="background:#e6f4ea; color:var(--success); font-size:0.7rem; margin-left:0.5rem;">${alert.active ? 'Active' : 'Paused'}</span>
                 </h3>
                 <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0;">${alert.location} • ${alert.type}</p>
                 <p style="color:var(--text-muted); font-size:0.85rem;">${alert.salary}</p>
              </div>
              <div style="color:var(--text-muted); font-size:0.85rem; margin-right:2rem; text-align:center;">
                 <i class="fa-regular fa-envelope"></i> ${alert.frequency}<br>Last sent: Today
              </div>
              <label class="toggle-switch">
                 <input type="checkbox" class="alert-toggle" data-id="${alert.id}" ${alert.active ? 'checked' : ''}>
                 <span class="slider"></span>
              </label>
           </div>
        `).join('');
     }
     
     document.body.addEventListener('change', (e) => {
        if(e.target.classList.contains('alert-toggle')){
           showAlert('alertStatus', 'Job alert updated successfully.', 'success');
        }
     });

     document.getElementById('createAlertBtn')?.addEventListener('click', () => {
        showAlert('alertStatus', 'Job alert created successfully.', 'success');
     });
  }

  // PROFILE
  if (currentPage === 'profile.html') {
     document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
        showAlert('profileAlert', 'Profile updated successfully.', 'success');
     });
  }

  // RESUME
  if (currentPage === 'resume.html') {
     const resumesList = document.getElementById('resumesList');
     if (resumesList) {
        resumesList.innerHTML = resumes.map(r => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:1rem; border:1px solid var(--border-color); border-radius:8px; margin-bottom:1rem;">
             <div style="display:flex; gap:1rem; align-items:center;">
                <div style="background:#eef2ff; color:#4f46e5; padding:0.5rem; border-radius:8px;"><i class="fa-solid fa-file-word"></i></div>
                <div>
                   <h4 style="color:var(--secondary-color); font-size:0.95rem;">${r.name} ${r.isPrimary ? '<span class="job-badge" style="background:#e6f4ea; color:var(--success); margin-left:0.5rem;">Primary</span>' : ''}</h4>
                   <p style="color:var(--text-muted); font-size:0.8rem; margin:0;">Last updated: ${r.date} • ${r.size}</p>
                </div>
             </div>
             <div>
                ${r.isPrimary ? '<span style="color:var(--success); font-weight:500; font-size:0.9rem; margin-right:1rem;">In Use</span>' : '<button class="btn-primary" style="padding:0.3rem 0.8rem; font-size:0.8rem; width:auto; background:transparent; border:1px solid var(--primary-color); color:var(--primary-color); margin-right:1rem;">Set as Primary</button>'}
                <i class="fa-solid fa-ellipsis-vertical" style="color:var(--text-muted); cursor:pointer;"></i>
             </div>
          </div>
        `).join('');
     }
  }

  // SETTINGS
  if (currentPage === 'settings.html') {
     document.getElementById('settingsForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        showAlert('settingsAlert', 'Settings updated successfully.', 'success');
     });
  }

});
