// Data Storage
let trainers = JSON.parse(localStorage.getItem('trainers')) || [];
let assignments = JSON.parse(localStorage.getItem('assignments')) || [];

const schools = [
    "Academic Heights", "Geethanjali Devarshasr", "SR Primes", "Birla Open Minds", 
    "Lotus National School", "Walkertown School", "LAURUS", "SENTIA School", 
    "JVHS", "St. Mary's School", "St. Joseph's High School", "Samyuktha High School", 
    "St. Anthony's High School", "Revathi High School", "Gurukul Vidyalaya", "Zeenas", 
    "St. Peter's High School", "St. Xavier's", "Little Flowers", "Shivaji Vidhya Peeth", 
    "MLRIT College", "Cornerstone School", "Sri Sloka", "CMR Kompally", 
    "Lead India Bharath", "Vivekananda", "AMS College", "Cheric International School", 
    "Mount Litera Zee School", "Sri Vamshidhar High School", "Marica High School", 
    "Phoenix Greens School of Learning", "Oakridge International School", 
    "Delhi School of Excellence Attapur", "Brigade Public School", 
    "VRS & Vignana Jyothi Residential School", "Shantiniketan Vidyalaya", 
    "Diksha School", "Pallavi Model School Bowenpally", "Pebble Creek Life School", 
    "Meluha School", "Edify World School Attapur", "Holy angles", "Edify World School Balapur", 
    "CMR International School", "Sri Vidya Secondary School", 
    "Shree Hanuman Vyayam Shala Public School", "Saritha Vidya Niketan", 
    "Hindu Public School", "Phoenix Greens School of Learning",
    "Jiva Gurukulam", "Anna Memorial High School"
];

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Import/Export variables
let currentImportType = 'trainers';
let importData = [];

// Initialize the application
function init() {
    // Migrate existing trainers to include aadhar field
    trainers = trainers.map(trainer => ({
        ...trainer,
        aadhar: trainer.aadhar || ''
    }));
    
    loadSchoolOptions();
    updateDashboard();
    renderSchedule();
    renderTrainers();
    renderSchools();
    updateReports();
}

// Tab switching
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-tab').forEach(nav => {
        nav.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');

    // Refresh content based on tab
    if (tabName === 'schedule') renderSchedule();
    if (tabName === 'trainers') renderTrainers();
    if (tabName === 'schools') renderSchools();
    if (tabName === 'reports') updateReports();
}

// Export functions
function exportTrainers() {
    let csv = 'Name,Email,Phone,Aadhar,Schools Assigned,Total Students,Utilization\n';
    
    trainers.forEach(trainer => {
        const trainerAssignments = assignments.filter(a => a.trainerId === trainer.id);
        const totalStudents = trainerAssignments.reduce((sum, a) => sum + a.studentCount, 0);
        const utilization = Math.round((trainerAssignments.length / 7) * 100);
        
        csv += `"${trainer.name}","${trainer.email || ''}","${trainer.phone || ''}","${trainer.aadhar || ''}",${trainerAssignments.length},${totalStudents},${utilization}%\n`;
    });
    
    downloadCSV(csv, `trainers_export_${getCurrentDate()}.csv`);
    showExportSuccess('Trainers exported successfully!');
    closeModal('exportModal');
}

function exportAssignments() {
    let csv = 'TrainerName,TrainerPhone,SchoolName,Day,StartTime,EndTime,StudentCount\n';
    
    assignments.forEach(assignment => {
        const trainer = trainers.find(t => t.id === assignment.trainerId);
        csv += `"${trainer ? trainer.name : 'Unknown'}","${trainer ? trainer.phone : ''}","${assignment.schoolName}","${assignment.day}","${assignment.startTime}","${assignment.endTime}",${assignment.studentCount}\n`;
    });
    
    downloadCSV(csv, `assignments_export_${getCurrentDate()}.csv`);
    showExportSuccess('Assignments exported successfully!');
    closeModal('exportModal');
}

function exportSchedule() {
    let csv = 'Trainer,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday\n';
    
    trainers.forEach(trainer => {
        let row = `"${trainer.name}"`;
        days.forEach(day => {
            const assignment = assignments.find(a => a.trainerId === trainer.id && a.day === day);
            if (assignment) {
                row += `,"${assignment.schoolName} (${assignment.startTime}-${assignment.endTime})"`;
            } else {
                row += ',"Free"';
            }
        });
        csv += row + '\n';
    });
    
    downloadCSV(csv, `weekly_schedule_${getCurrentDate()}.csv`);
    showExportSuccess('Weekly schedule exported successfully!');
    closeModal('exportModal');
}

function exportComplete() {
    let csv = 'TrainerName,TrainerEmail,TrainerPhone,TrainerAadhar,SchoolName,Day,StartTime,EndTime,StudentCount\n';
    
    assignments.forEach(assignment => {
        const trainer = trainers.find(t => t.id === assignment.trainerId);
        csv += `"${trainer ? trainer.name : 'Unknown'}","${trainer ? trainer.email : ''}","${trainer ? trainer.phone : ''}","${trainer ? trainer.aadhar : ''}","${assignment.schoolName}","${assignment.day}","${assignment.startTime}","${assignment.endTime}",${assignment.studentCount}\n`;
    });
    
    downloadCSV(csv, `complete_data_export_${getCurrentDate()}.csv`);
    showExportSuccess('Complete data exported successfully!');
    closeModal('exportModal');
}

function getCurrentDate() {
    const now = new Date();
    return now.getFullYear() + '-' + 
           String(now.getMonth() + 1).padStart(2, '0') + '-' + 
           String(now.getDate()).padStart(2, '0');
}

function showExportSuccess(message) {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: #28a745; color: white; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 10000; animation: slideInRight 0.3s ease-out;">
            ✅ ${message}
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function downloadTemplate(type) {
    let csv = '';
    let filename = '';
    
    if (type === 'trainers') {
        csv = 'Name,Email,Phone,Aadhar\n';
        csv += 'JADI RAVINDER,ravinderjadi939@gmail.com,9515726476,271131479373\n';
        csv += 'THIRUPATHI VISHNUVARDHAN,vishnuthirupathi63@gmail.com,8919996323,495714608022\n';
        csv += 'BANOTHU NARASIMHA,banothunarasimha854@gmail.com,9014260942,792795447010\n';
        csv += 'Sample Trainer 1,trainer1@email.com,9876543210,123456789012\n';
        csv += 'Sample Trainer 2,trainer2@email.com,9876543211,123456789013\n';
        filename = 'trainers_template.csv';
    } else if (type === 'assignments') {
        csv = 'TrainerName,SchoolName,Day,StartTime,EndTime,StudentCount\n';
        
        // Use existing trainers if available, otherwise use sample data
        if (trainers.length > 0) {
            const sampleTrainer = trainers[0].name;
            csv += `${sampleTrainer},Academic Heights,monday,09:00,11:00,30\n`;
            csv += `${sampleTrainer},Primes,tuesday,14:00,16:00,25\n`;
            if (trainers.length > 1) {
                const sampleTrainer2 = trainers[1].name;
                csv += `${sampleTrainer2},Birla Open Minds,wednesday,10:00,12:00,28\n`;
            }
        } else {
            csv += 'JADI RAVINDER,Academic Heights,monday,09:00,11:00,30\n';
            csv += 'THIRUPATHI VISHNUVARDHAN,Primes,tuesday,14:00,16:00,25\n';
            csv += 'BANOTHU NARASIMHA,Birla Open Minds,wednesday,10:00,12:00,28\n';
        }
        
        filename = 'assignments_template.csv';
    } else if (type === 'everything') {
        csv = 'TrainerName,TrainerEmail,TrainerPhone,TrainerAadhar,SchoolName,Day,StartTime,EndTime,StudentCount\n';
        csv += 'JADI RAVINDER,ravinderjadi939@gmail.com,9515726476,271131479373,Academic Heights,monday,09:00,11:00,30\n';
        csv += 'JADI RAVINDER,ravinderjadi939@gmail.com,9515726476,271131479373,Primes,wednesday,14:00,16:00,25\n';
        csv += 'THIRUPATHI VISHNUVARDHAN,vishnuthirupathi63@gmail.com,8919996323,495714608022,Birla Open Minds,tuesday,10:00,12:00,35\n';
        csv += 'BANOTHU NARASIMHA,banothunarasimha854@gmail.com,9014260942,792795447010,LAURUS,thursday,13:00,15:00,28\n';
        csv += 'Sample Trainer,trainer@email.com,9876543210,123456789012,St. Marys School,friday,09:30,11:30,32\n';
        filename = 'everything_template.csv';
    }
    
    downloadCSV(csv, filename);
    
    // Show success message
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = '✅ Downloaded!';
    button.style.background = '#28a745';
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = '';
    }, 2000);
}

// Import functions
function setImportType(type) {
    currentImportType = type;
    
    // Update button styles
    document.getElementById('importTrainersBtn').className = type === 'trainers' ? 'btn import-type-btn' : 'btn btn-secondary import-type-btn';
    document.getElementById('importAssignmentsBtn').className = type === 'assignments' ? 'btn import-type-btn' : 'btn btn-secondary import-type-btn';
    document.getElementById('importEverythingBtn').className = type === 'everything' ? 'btn import-type-btn' : 'btn btn-secondary import-type-btn';
    
    // Show/hide format sections
    document.getElementById('trainerFormat').style.display = type === 'trainers' ? 'block' : 'none';
    document.getElementById('assignmentFormat').style.display = type === 'assignments' ? 'block' : 'none';
    document.getElementById('everythingFormat').style.display = type === 'everything' ? 'block' : 'none';
    
    // Clear any existing import
    clearImport();
}

// Drag and drop handlers
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = document.getElementById('importDropZone');
    dropZone.style.borderColor = '#667eea';
    dropZone.style.backgroundColor = '#f0f4ff';
}

function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = document.getElementById('importDropZone');
    dropZone.style.borderColor = '#ddd';
    dropZone.style.backgroundColor = 'transparent';
}

function handleFileDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = document.getElementById('importDropZone');
    dropZone.style.borderColor = '#ddd';
    dropZone.style.backgroundColor = 'transparent';
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        processFile(files[0]);
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
}

function processFile(file) {
    if (!file.name.toLowerCase().endsWith('.csv')) {
        alert('Please select a CSV file (.csv extension required)');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const csv = e.target.result;
            parseCSV(csv);
        } catch (error) {
            alert('Error reading file: ' + error.message);
        }
    };
    reader.readAsText(file);
}

function parseCSV(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
        alert('CSV file must have at least a header row and one data row.');
        return;
    }

    // Parse headers and rows
    const headers = parseCSVLine(lines[0]);
    const rows = lines.slice(1).map(line => parseCSVLine(line)).filter(row => row.some(cell => cell.trim()));

    if (rows.length === 0) {
        alert('No valid data rows found in CSV file.');
        return;
    }

    // Validate headers
    if (!validateHeaders(headers)) {
        return;
    }

    // Convert to objects
    importData = rows.map(row => {
        const obj = {};
        headers.forEach((header, index) => {
            obj[header.toLowerCase().trim()] = (row[index] || '').trim();
        });
        return obj;
    });

    // Show preview
    showPreview(headers, rows.slice(0, 5));
    document.getElementById('importBtn').disabled = false;
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    
    result.push(current.trim());
    return result;
}

function validateHeaders(headers) {
    const normalized = headers.map(h => h.toLowerCase().trim());
    
    if (currentImportType === 'trainers') {
        if (!normalized.includes('name')) {
            alert('Trainer CSV must have a "Name" column. Found: ' + headers.join(', '));
            return false;
        }
    } else if (currentImportType === 'assignments') {
        const requiredKeywords = ['trainer', 'school', 'day', 'start', 'end', 'student'];
        const missing = requiredKeywords.filter(keyword => {
            return !normalized.some(h => h.includes(keyword));
        });
        
        if (missing.length > 2) { // Allow some flexibility
            alert('Assignment CSV should contain columns for: TrainerName, SchoolName, Day, StartTime, EndTime, StudentCount');
            return false;
        }
    } else if (currentImportType === 'everything') {
        // Check for required fields for everything import
        const requiredFields = [
            { field: 'trainername', variations: ['trainername', 'trainer name', 'trainer_name', 'name'] },
            { field: 'traineremail', variations: ['traineremail', 'trainer email', 'email', 'mail'] },
            { field: 'trainerphone', variations: ['trainerphone', 'trainer phone', 'phone', 'mobile'] },
            { field: 'schoolname', variations: ['schoolname', 'school name', 'school_name', 'school'] },
            { field: 'day', variations: ['day', 'weekday', 'day of week'] },
            { field: 'starttime', variations: ['starttime', 'start time', 'start_time'] },
            { field: 'endtime', variations: ['endtime', 'end time', 'end_time'] },
            { field: 'studentcount', variations: ['studentcount', 'student count', 'students'] }
        ];
        
        const missingFields = [];
        requiredFields.forEach(reqField => {
            const found = reqField.variations.some(variation => normalized.includes(variation));
            if (!found) {
                missingFields.push(reqField.field);
            }
        });
        
        if (missingFields.length > 0) {
            alert(`Missing required columns for Everything import: ${missingFields.join(', ')}\n\nRequired: TrainerName, TrainerEmail, TrainerPhone, TrainerAadhar, SchoolName, Day, StartTime, EndTime, StudentCount`);
            return false;
        }
    }
    
    return true;
}

function showPreview(headers, rows) {
    const preview = document.getElementById('importPreview');
    const table = document.getElementById('previewTable');
    const count = document.getElementById('previewCount');
    
    let html = '<table style="width: 100%; border-collapse: collapse; font-size: 12px;">';
    html += '<tr style="background: #f1f2f6;">';
    headers.forEach(header => {
        html += `<th style="padding: 8px; border: 1px solid #ddd;">${header}</th>`;
    });
    html += '</tr>';
    
    rows.forEach(row => {
        html += '<tr>';
        row.forEach(cell => {
            html += `<td style="padding: 8px; border: 1px solid #ddd;">${cell}</td>`;
        });
        html += '</tr>';
    });
    html += '</table>';
    
    table.innerHTML = html;
    count.textContent = importData.length;
    preview.style.display = 'block';
}

function processImport() {
    let successCount = 0;
    let errorCount = 0;
    let errors = [];
    let trainersCreated = 0;
    let trainersUpdated = 0;
    let assignmentsCreated = 0;

    if (currentImportType === 'trainers') {
        importData.forEach((row, index) => {
            try {
                const name = row.name;
                if (!name) throw new Error('Name is required');
                
                if (trainers.find(t => t.name.toLowerCase() === name.toLowerCase())) {
                    throw new Error(`Trainer "${name}" already exists`);
                }
                
                const aadhar = row.aadhar || '';
                if (aadhar && !/^[0-9]{12}$/.test(aadhar.replace(/\s/g, ''))) {
                    throw new Error('Aadhar must be 12 digits');
                }
                
                trainers.push({
                    id: Date.now().toString() + '_' + index + '_' + Math.random().toString(36).substr(2, 5),
                    name: name,
                    email: row.email || '',
                    phone: row.phone || '',
                    aadhar: aadhar.replace(/\s/g, ''),
                    createdAt: new Date().toISOString()
                });
                
                successCount++;
            } catch (error) {
                errorCount++;
                errors.push(`Row ${index + 2}: ${error.message}`);
            }
        });
    } else if (currentImportType === 'assignments') {
        importData.forEach((row, index) => {
            try {
                const trainerName = row.trainername || row['trainer name'] || row.name;
                const schoolName = row.schoolname || row['school name'];
                const day = (row.day || '').toLowerCase();
                const startTime = row.starttime || row['start time'];
                const endTime = row.endtime || row['end time'];
                const studentCount = parseInt(row.studentcount || row['student count'] || row.students);
                
                if (!trainerName || !schoolName || !day || !startTime || !endTime || !studentCount) {
                    throw new Error('All fields required');
                }
                
                const trainer = trainers.find(t => t.name.toLowerCase() === trainerName.toLowerCase());
                if (!trainer) {
                    throw new Error(`Trainer "${trainerName}" not found`);
                }
                
                const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                if (!validDays.includes(day)) {
                    throw new Error(`Invalid day: ${day}`);
                }
                
                if (isNaN(studentCount) || studentCount < 1) {
                    throw new Error('Invalid student count');
                }
                
                const conflict = assignments.find(a => a.trainerId === trainer.id && a.day === day);
                if (conflict) {
                    throw new Error(`Trainer already assigned on ${day}`);
                }
                
                assignments.push({
                    id: Date.now().toString() + '_' + index + '_' + Math.random().toString(36).substr(2, 5),
                    trainerId: trainer.id,
                    schoolName: schoolName,
                    day: day,
                    startTime: startTime,
                    endTime: endTime,
                    studentCount: studentCount,
                    createdAt: new Date().toISOString()
                });
                
                successCount++;
            } catch (error) {
                errorCount++;
                errors.push(`Row ${index + 2}: ${error.message}`);
            }
        });
    } else if (currentImportType === 'everything') {
        // Process everything import - trainers and assignments together
        const processedTrainers = new Map(); // To track unique trainers
        
        importData.forEach((row, index) => {
            try {
                // Extract trainer data
                const trainerName = row.trainername || row['trainer name'] || row.name;
                const trainerEmail = row.traineremail || row['trainer email'] || row.email || '';
                const trainerPhone = row.trainerphone || row['trainer phone'] || row.phone || '';
                const trainerAadhar = row.traineraadhar || row['trainer aadhar'] || row.aadhar || '';
                
                // Extract assignment data
                const schoolName = row.schoolname || row['school name'];
                const day = (row.day || '').toLowerCase();
                const startTime = row.starttime || row['start time'];
                const endTime = row.endtime || row['end time'];
                const studentCount = parseInt(row.studentcount || row['student count'] || row.students);
                
                // Validate required fields
                if (!trainerName || !schoolName || !day || !startTime || !endTime || !studentCount) {
                    throw new Error('All fields required');
                }
                
                // Validate day
                const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                if (!validDays.includes(day)) {
                    throw new Error(`Invalid day: ${day}`);
                }
                
                // Validate student count
                if (isNaN(studentCount) || studentCount < 1) {
                    throw new Error('Invalid student count');
                }
                
                // Validate Aadhar if provided
                if (trainerAadhar && !/^[0-9]{12}$/.test(trainerAadhar.replace(/\s/g, ''))) {
                    throw new Error('Aadhar must be 12 digits');
                }
                
                // Process trainer (create or update)
                let trainer = trainers.find(t => t.name.toLowerCase() === trainerName.toLowerCase());
                
                if (!trainer) {
                    // Create new trainer
                    const trainerId = Date.now().toString() + '_' + index + '_' + Math.random().toString(36).substr(2, 9);
                    trainer = {
                        id: trainerId,
                        name: trainerName,
                        email: trainerEmail,
                        phone: trainerPhone,
                        aadhar: trainerAadhar.replace(/\s/g, ''),
                        createdAt: new Date().toISOString()
                    };
                    trainers.push(trainer);
                    trainersCreated++;
                    processedTrainers.set(trainerName.toLowerCase(), 'created');
                } else {
                    // Update existing trainer if new info provided
                    let updated = false;
                    if (trainerEmail && trainerEmail !== trainer.email) {
                        trainer.email = trainerEmail;
                        updated = true;
                    }
                    if (trainerPhone && trainerPhone !== trainer.phone) {
                        trainer.phone = trainerPhone;
                        updated = true;
                    }
                    if (trainerAadhar && trainerAadhar.replace(/\s/g, '') !== trainer.aadhar) {
                        trainer.aadhar = trainerAadhar.replace(/\s/g, '');
                        updated = true;
                    }
                    if (updated) {
                        trainer.updatedAt = new Date().toISOString();
                        if (!processedTrainers.has(trainerName.toLowerCase())) {
                            trainersUpdated++;
                            processedTrainers.set(trainerName.toLowerCase(), 'updated');
                        }
                    }
                }
                
                // Check for assignment conflicts
                const conflict = assignments.find(a => a.trainerId === trainer.id && a.day === day);
                if (conflict) {
                    throw new Error(`Trainer "${trainerName}" already assigned on ${day}`);
                }
                
                // Create assignment
                assignments.push({
                    id: Date.now().toString() + '_' + index + '_' + Math.random().toString(36).substr(2, 9),
                    trainerId: trainer.id,
                    schoolName: schoolName,
                    day: day,
                    startTime: startTime,
                    endTime: endTime,
                    studentCount: studentCount,
                    createdAt: new Date().toISOString()
                });
                
                assignmentsCreated++;
                successCount++;
                
            } catch (error) {
                errorCount++;
                errors.push(`Row ${index + 2}: ${error.message}`);
            }
        });
    }

    showImportResults(successCount, errorCount, errors, trainersCreated, trainersUpdated, assignmentsCreated);
    
    if (successCount > 0) {
        saveData();
        init(); // Refresh all views
    }
}

function showImportResults(successCount, errorCount, errors, trainersCreated = 0, trainersUpdated = 0, assignmentsCreated = 0) {
    const results = document.getElementById('importResults');
    const content = document.getElementById('importResultsContent');
    
    let html = `
        <div style="padding: 15px; background: ${successCount > 0 ? '#d5f4e6' : '#ffe0e0'}; border-radius: 8px; margin: 10px 0;">
            <h4>Import Results</h4>
            <p><strong>✅ Successfully processed:</strong> ${successCount} records</p>
            <p><strong>❌ Errors:</strong> ${errorCount} records</p>
    `;
    
    // Add detailed breakdown for everything import
    if (currentImportType === 'everything') {
        html += `
            <div style="margin-top: 10px; padding: 10px; background: rgba(255,255,255,0.7); border-radius: 5px;">
                <strong>Detailed Breakdown:</strong><br>
                🆕 New trainers created: ${trainersCreated}<br>
                📝 Existing trainers updated: ${trainersUpdated}<br>
                📅 Assignments created: ${assignmentsCreated}
            </div>
        `;
    }
    
    html += '</div>';
    
    if (errors.length > 0) {
        html += '<div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-top: 10px;">';
        html += '<h4>❗ Error Details:</h4>';
        html += '<div style="max-height: 150px; overflow-y: auto; background: white; padding: 10px; border-radius: 5px; margin-top: 10px;">';
        errors.slice(0, 10).forEach(error => {
            html += `<div style="color: #d63384; margin: 3px 0;">• ${error}</div>`;
        });
        if (errors.length > 10) {
            html += `<div style="color: #6c757d; margin-top: 10px;">... and ${errors.length - 10} more errors</div>`;
        }
        html += '</div></div>';
    }
    
    if (successCount > 0) {
        let successMessage = '';
        if (currentImportType === 'everything') {
            successMessage = '🎉 Everything imported successfully! Trainers and assignments have been processed. Check other tabs to see your imported data.';
        } else {
            successMessage = '🎉 Data imported successfully! Check other tabs to see your imported data.';
        }
        html += `<div style="margin-top: 15px; padding: 10px; background: #d1ecf1; color: #0c5460; border-radius: 5px;">${successMessage}</div>`;
    }
    
    content.innerHTML = html;
    results.style.display = 'block';
}

function clearImport() {
    document.getElementById('importFile').value = '';
    document.getElementById('importPreview').style.display = 'none';
    document.getElementById('importResults').style.display = 'none';
    document.getElementById('importBtn').disabled = true;
    importData = [];
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
    if (modalId === 'assignSchoolModal') {
        loadTrainerOptions();
    } else if (modalId === 'exportModal') {
        updateExportModalStats();
    }
}

function updateExportModalStats() {
    document.getElementById('exportTrainerCount').textContent = trainers.length;
    document.getElementById('exportAssignmentCount').textContent = assignments.length;
    document.getElementById('exportSchoolCount').textContent = assignments.length;
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Load options for dropdowns
function loadSchoolOptions() {
    const select = document.getElementById('assignSchoolName');
    select.innerHTML = '<option value="">Choose a school...</option>';
    schools.forEach(school => {
        select.innerHTML += `<option value="${school}">${school}</option>`;
    });
}

function loadTrainerOptions() {
    const select = document.getElementById('assignTrainer');
    select.innerHTML = '<option value="">Choose a trainer...</option>';
    trainers.forEach(trainer => {
        select.innerHTML += `<option value="${trainer.id}">${trainer.name}</option>`;
    });
}

// Edit trainer
function editTrainer(trainerId) {
    const trainer = trainers.find(t => t.id === trainerId);
    if (!trainer) return;
    
    document.getElementById('editTrainerId').value = trainer.id;
    document.getElementById('editTrainerName').value = trainer.name;
    document.getElementById('editTrainerEmail').value = trainer.email || '';
    document.getElementById('editTrainerPhone').value = trainer.phone || '';
    document.getElementById('editTrainerAadhar').value = trainer.aadhar || '';
    
    openModal('editTrainerModal');
}

// Update trainer
function updateTrainer(event) {
    event.preventDefault();
    const trainerId = document.getElementById('editTrainerId').value;
    const name = document.getElementById('editTrainerName').value;
    const email = document.getElementById('editTrainerEmail').value;
    const phone = document.getElementById('editTrainerPhone').value;
    const aadhar = document.getElementById('editTrainerAadhar').value;

    // Validate Aadhar if provided
    if (aadhar && !/^[0-9]{12}$/.test(aadhar)) {
        alert('Aadhar card number must be exactly 12 digits');
        return;
    }

    const trainerIndex = trainers.findIndex(t => t.id === trainerId);
    if (trainerIndex !== -1) {
        trainers[trainerIndex] = {
            ...trainers[trainerIndex],
            name,
            email,
            phone,
            aadhar,
            updatedAt: new Date().toISOString()
        };
        
        saveData();
        closeModal('editTrainerModal');
        renderTrainers();
        renderSchedule();
        updateDashboard();
    }
}

// Edit assignment
function editAssignment(trainerId, day) {
    const assignment = assignments.find(a => a.trainerId === trainerId && a.day === day);
    
    if (assignment) {
        // Edit existing assignment
        document.getElementById('editAssignmentId').value = assignment.id;
        document.getElementById('editAssignTrainer').value = assignment.trainerId;
        document.getElementById('editAssignSchoolName').value = assignment.schoolName;
        document.getElementById('editAssignDay').value = assignment.day;
        document.getElementById('editAssignStartTime').value = assignment.startTime;
        document.getElementById('editAssignEndTime').value = assignment.endTime;
        document.getElementById('editStudentCount').value = assignment.studentCount;
        
        // Load options
        loadTrainerOptionsForEdit();
        loadSchoolOptionsForEdit();
        
        openModal('editAssignmentModal');
    } else {
        // Create new assignment
        document.getElementById('editAssignmentId').value = '';
        document.getElementById('editAssignTrainer').value = trainerId;
        document.getElementById('editAssignSchoolName').value = '';
        document.getElementById('editAssignDay').value = day;
        document.getElementById('editAssignStartTime').value = '';
        document.getElementById('editAssignEndTime').value = '';
        document.getElementById('editStudentCount').value = '';
        
        // Load options
        loadTrainerOptionsForEdit();
        loadSchoolOptionsForEdit();
        
        openModal('editAssignmentModal');
    }
}

// Load trainer options for edit modal
function loadTrainerOptionsForEdit() {
    const select = document.getElementById('editAssignTrainer');
    select.innerHTML = '<option value="">Choose a trainer...</option>';
    trainers.forEach(trainer => {
        select.innerHTML += `<option value="${trainer.id}">${trainer.name}</option>`;
    });
}

// Load school options for edit modal
function loadSchoolOptionsForEdit() {
    const select = document.getElementById('editAssignSchoolName');
    select.innerHTML = '<option value="">Choose a school...</option>';
    schools.forEach(school => {
        select.innerHTML += `<option value="${school}">${school}</option>`;
    });
}

// Update assignment
function updateAssignment(event) {
    event.preventDefault();
    const assignmentId = document.getElementById('editAssignmentId').value;
    const trainerId = document.getElementById('editAssignTrainer').value;
    const schoolName = document.getElementById('editAssignSchoolName').value;
    const day = document.getElementById('editAssignDay').value;
    const startTime = document.getElementById('editAssignStartTime').value;
    const endTime = document.getElementById('editAssignEndTime').value;
    const studentCount = parseInt(document.getElementById('editStudentCount').value);

    // Check for conflicts (excluding current assignment)
    const conflict = assignments.find(a => 
        a.trainerId === trainerId && 
        a.day === day && 
        a.id !== assignmentId
    );

    if (conflict) {
        alert('Trainer already has an assignment on this day!');
        return;
    }

    if (assignmentId) {
        // Update existing assignment
        const assignmentIndex = assignments.findIndex(a => a.id === assignmentId);
        if (assignmentIndex !== -1) {
            assignments[assignmentIndex] = {
                ...assignments[assignmentIndex],
                trainerId,
                schoolName,
                day,
                startTime,
                endTime,
                studentCount,
                updatedAt: new Date().toISOString()
            };
        }
    } else {
        // Create new assignment
        const assignment = {
            id: Date.now().toString(),
            trainerId,
            schoolName,
            day,
            startTime,
            endTime,
            studentCount,
            createdAt: new Date().toISOString()
        };
        assignments.push(assignment);
    }

    saveData();
    closeModal('editAssignmentModal');
    renderSchedule();
    renderSchools();
    updateDashboard();
    updateReports();
}

// Delete assignment from edit modal
function deleteAssignmentFromEdit() {
    const assignmentId = document.getElementById('editAssignmentId').value;
    if (assignmentId && confirm('Are you sure you want to delete this assignment?')) {
        assignments = assignments.filter(a => a.id !== assignmentId);
        saveData();
        closeModal('editAssignmentModal');
        renderSchedule();
        renderSchools();
        updateDashboard();
        updateReports();
    }
}

// Add trainer
function addTrainer(event) {
    event.preventDefault();
    const name = document.getElementById('trainerName').value;
    const email = document.getElementById('trainerEmail').value;
    const phone = document.getElementById('trainerPhone').value;
    const aadhar = document.getElementById('trainerAadhar').value;

    // Validate Aadhar if provided
    if (aadhar && !/^[0-9]{12}$/.test(aadhar)) {
        alert('Aadhar card number must be exactly 12 digits');
        return;
    }

    const trainer = {
        id: Date.now().toString(),
        name,
        email,
        phone,
        aadhar,
        createdAt: new Date().toISOString()
    };

    trainers.push(trainer);
    saveData();
    closeModal('addTrainerModal');
    renderTrainers();
    updateDashboard();
    
    // Reset form
    document.getElementById('trainerName').value = '';
    document.getElementById('trainerEmail').value = '';
    document.getElementById('trainerPhone').value = '';
    document.getElementById('trainerAadhar').value = '';
}

// Assign school
function assignSchool(event) {
    event.preventDefault();
    const trainerId = document.getElementById('assignTrainer').value;
    const schoolName = document.getElementById('assignSchoolName').value;
    const day = document.getElementById('assignDay').value;
    const startTime = document.getElementById('assignStartTime').value;
    const endTime = document.getElementById('assignEndTime').value;
    const studentCount = parseInt(document.getElementById('studentCount').value);

    // Check for conflicts
    const conflict = assignments.find(a => 
        a.trainerId === trainerId && a.day === day
    );

    if (conflict) {
        alert('Trainer already has an assignment on this day!');
        return;
    }

    const assignment = {
        id: Date.now().toString(),
        trainerId,
        schoolName,
        day,
        startTime,
        endTime,
        studentCount,
        createdAt: new Date().toISOString()
    };

    assignments.push(assignment);
    saveData();
    closeModal('assignSchoolModal');
    renderSchedule();
    renderSchools();
    updateDashboard();
    updateReports();
}

// Render schedule calendar
function renderSchedule() {
    const calendar = document.getElementById('scheduleCalendar');
    let html = '<div class="calendar-header">Trainer</div>';
    
    // Header days
    dayNames.forEach(day => {
        html += `<div class="calendar-header">${day}</div>`;
    });

    // Trainer rows
    trainers.forEach(trainer => {
        html += `<div class="trainer-name">${trainer.name}</div>`;
        
        days.forEach(day => {
            const assignment = assignments.find(a => 
                a.trainerId === trainer.id && a.day === day
            );
            
            let cellClass = 'calendar-cell free';
            let content = '<div style="color: #666; font-size: 12px;">Free</div>';
            
            if (assignment) {
                cellClass = 'calendar-cell engaged';
                content = `
                    <div class="assignment">${assignment.schoolName}</div>
                    <div class="time-slot">${assignment.startTime} - ${assignment.endTime}</div>
                    <div style="font-size: 10px; color: #666;">${assignment.studentCount} students</div>
                `;
            }
            
            html += `<div class="${cellClass}" onclick="editAssignment('${trainer.id}', '${day}')">${content}</div>`;
        });
    });

    calendar.innerHTML = html;
}

// Render trainers list
function renderTrainers() {
    const container = document.getElementById('trainersList');
    
    if (trainers.length === 0) {
        container.innerHTML = '<div class="loading">No trainers added yet. Click "Add Trainer" to get started!</div>';
        return;
    }

    let html = '';
    trainers.forEach(trainer => {
        const trainerAssignments = assignments.filter(a => a.trainerId === trainer.id);
        const totalStudents = trainerAssignments.reduce((sum, a) => sum + a.studentCount, 0);
        
        html += `
            <div class="trainer-card">
                <div class="trainer-header">
                    <h3>${trainer.name}</h3>
                    <div>
                        <button class="btn" onclick="editTrainer('${trainer.id}')">✏️ Edit</button>
                        <button class="btn btn-danger" onclick="deleteTrainer('${trainer.id}')">🗑️ Delete</button>
                    </div>
                </div>
                <p><strong>Email:</strong> ${trainer.email || 'Not provided'}</p>
                <p><strong>Phone:</strong> ${trainer.phone || 'Not provided'}</p>
                <p><strong>Aadhar:</strong> ${trainer.aadhar ? '**** **** ' + trainer.aadhar.slice(-4) : 'Not provided'}</p>
                <p><strong>Total Schools:</strong> ${trainerAssignments.length}/7</p>
                <p><strong>Total Students:</strong> ${totalStudents}</p>
                
                <div class="assignment-list">
                    ${days.map(day => {
                        const assignment = trainerAssignments.find(a => a.day === day);
                        const dayName = dayNames[days.indexOf(day)];
                        
                        if (assignment) {
                            return `
                                <div class="day-assignment has-assignment" onclick="editAssignment('${trainer.id}', '${day}')" style="cursor: pointer;" title="Click to edit">
                                    <strong>${dayName}</strong><br>
                                    ${assignment.schoolName}<br>
                                    <small>${assignment.startTime}-${assignment.endTime}</small><br>
                                    <small>${assignment.studentCount} students</small>
                                </div>
                            `;
                        } else {
                            return `
                                <div class="day-assignment" onclick="editAssignment('${trainer.id}', '${day}')" style="cursor: pointer;" title="Click to add assignment">
                                    <strong>${dayName}</strong><br>
                                    <small>Free</small>
                                </div>
                            `;
                        }
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Render schools list
function renderSchools() {
    const container = document.getElementById('schoolsList');
    let html = '';
    
    schools.forEach(school => {
        const assignment = assignments.find(a => a.schoolName === school);
        
        if (assignment) {
            const trainer = trainers.find(t => t.id === assignment.trainerId);
            html += `
                <div class="trainer-card">
                    <h3>${school}</h3>
                    <p><strong>Trainer:</strong> ${trainer ? trainer.name : 'Unknown'}</p>
                    <p><strong>Day:</strong> ${assignment.day.charAt(0).toUpperCase() + assignment.day.slice(1)}</p>
                    <p><strong>Time:</strong> ${assignment.startTime} - ${assignment.endTime}</p>
                    <p><strong>Students:</strong> ${assignment.studentCount}</p>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn" onclick="editAssignmentById('${assignment.id}')">✏️ Edit</button>
                        <button class="btn btn-danger" onclick="removeAssignment('${assignment.id}')">🗑️ Remove</button>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="trainer-card" style="opacity: 0.6;">
                    <h3>${school}</h3>
                    <p><em>Not assigned to any trainer</em></p>
                </div>
            `;
        }
    });
    
    container.innerHTML = html;
}

// Update dashboard statistics
function updateDashboard() {
    document.getElementById('totalTrainers').textContent = trainers.length;
    document.getElementById('assignedSchools').textContent = assignments.length;
    document.getElementById('totalStudents').textContent = 
        assignments.reduce((sum, a) => sum + a.studentCount, 0);
}

// Update reports
function updateReports() {
    const totalSlots = trainers.length * 7;
    const occupiedSlots = assignments.length;
    const utilization = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;
    
    document.getElementById('utilizationRate').textContent = utilization + '%';
    document.getElementById('avgStudentsPerTrainer').textContent = 
        trainers.length > 0 ? Math.round(assignments.reduce((sum, a) => sum + a.studentCount, 0) / trainers.length) : 0;
    document.getElementById('conflictCount').textContent = '0'; // TODO: Implement conflict detection
    document.getElementById('unassignedSchools').textContent = schools.length - assignments.length;
}

// Edit assignment by ID
function editAssignmentById(assignmentId) {
    const assignment = assignments.find(a => a.id === assignmentId);
    if (!assignment) return;
    
    document.getElementById('editAssignmentId').value = assignment.id;
    document.getElementById('editAssignTrainer').value = assignment.trainerId;
    document.getElementById('editAssignSchoolName').value = assignment.schoolName;
    document.getElementById('editAssignDay').value = assignment.day;
    document.getElementById('editAssignStartTime').value = assignment.startTime;
    document.getElementById('editAssignEndTime').value = assignment.endTime;
    document.getElementById('editStudentCount').value = assignment.studentCount;
    
    // Load options
    loadTrainerOptionsForEdit();
    loadSchoolOptionsForEdit();
    
    openModal('editAssignmentModal');
}

// Delete trainer
function deleteTrainer(trainerId) {
    if (confirm('Are you sure you want to delete this trainer? This will also remove all their assignments.')) {
        trainers = trainers.filter(t => t.id !== trainerId);
        assignments = assignments.filter(a => a.trainerId !== trainerId);
        saveData();
        renderTrainers();
        renderSchedule();
        updateDashboard();
        updateReports();
    }
}

// Remove assignment
function removeAssignment(assignmentId) {
    if (confirm('Are you sure you want to remove this assignment?')) {
        assignments = assignments.filter(a => a.id !== assignmentId);
        saveData();
        renderSchedule();
        renderSchools();
        updateDashboard();
        updateReports();
    }
}

// Search functions
function searchTrainers(query) {
    const cards = document.querySelectorAll('#trainersList .trainer-card');
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query.toLowerCase()) ? 'block' : 'none';
    });
}

function searchSchools(query) {
    const cards = document.querySelectorAll('#schoolsList .trainer-card');
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query.toLowerCase()) ? 'block' : 'none';
    });
}

function printSchedule() {
    window.print();
}

// Sample data
function loadSampleData() {
    if (confirm('This will replace all existing data with the official trainer data. Continue?')) {
        trainers = [
            { id: '1', name: 'JADI. RAVINDER', email: 'ravinderjadi939@gmail.com', phone: '9515726476', aadhar: '271131479373' },
            { id: '2', name: 'THIRUPATHI. VISHNUVARDHAN', email: 'vishnuthirupathi63@gmail.com', phone: '8919996323', aadhar: '495714608022' },
            { id: '3', name: 'BANOTHU. NARASIMHA', email: 'banothunarasimha854@gmail.com', phone: '9014260942', aadhar: '792795447010' },
            { id: '4', name: 'MUTHKANI NARESH', email: 'nareshnaresh04501@gmail.com', phone: '9381031996', aadhar: '991411184335' },
            { id: '5', name: 'DOMAKONDA.KAVYA', email: 'kavyareddy1789273@gmail.com', phone: '7661800304', aadhar: '955593339021' },
            { id: '6', name: 'Mangali Shiva Kumar', email: 'mshivakumar617@gmail.com', phone: '9010635122', aadhar: '872101859726' },
            { id: '7', name: 'Varala Jaya Prakash Reddy', email: 'jayaprakashvarala4@gmail.com', phone: '9392791427', aadhar: '216046239232' },
            { id: '8', name: 'Gopishetty Rohith Gupta', email: 'rohithguptha31@gmail.com', phone: '9381749437', aadhar: '609498846272' }
        ];
        
        assignments = [
            { id: '1', trainerId: '1', schoolName: 'Academic Heights', day: 'monday', startTime: '09:00', endTime: '11:00', studentCount: 30 },
            { id: '2', trainerId: '1', schoolName: 'Primes', day: 'wednesday', startTime: '14:00', endTime: '16:00', studentCount: 25 },
            { id: '3', trainerId: '2', schoolName: 'Birla Open Minds', day: 'tuesday', startTime: '10:00', endTime: '12:00', studentCount: 35 },
            { id: '4', trainerId: '2', schoolName: 'LAURUS', day: 'thursday', startTime: '13:00', endTime: '15:00', studentCount: 28 },
            { id: '5', trainerId: '3', schoolName: 'St. Mary\'s School', day: 'monday', startTime: '11:00', endTime: '13:00', studentCount: 32 },
            { id: '6', trainerId: '3', schoolName: 'JVHS', day: 'friday', startTime: '09:30', endTime: '11:30', studentCount: 27 },
            { id: '7', trainerId: '4', schoolName: 'Lotus National School', day: 'tuesday', startTime: '14:30', endTime: '16:30', studentCount: 29 },
            { id: '8', trainerId: '5', schoolName: 'Walkertown School', day: 'wednesday', startTime: '10:30', endTime: '12:30', studentCount: 31 },
            { id: '9', trainerId: '6', schoolName: 'SENTIA School', day: 'monday', startTime: '15:00', endTime: '17:00', studentCount: 26 },
            { id: '10', trainerId: '7', schoolName: 'St. Joseph\'s High School', day: 'thursday', startTime: '11:00', endTime: '13:00', studentCount: 33 },
            { id: '11', trainerId: '8', schoolName: 'Samyuktha High School', day: 'friday', startTime: '14:00', endTime: '16:00', studentCount: 28 }
        ];
        
        saveData();
        init();
        alert('Official trainer data loaded successfully!');
    }
}

function clearAllData() {
    if (confirm('This will delete ALL data permanently. Are you sure?')) {
        trainers = [];
        assignments = [];
        saveData();
        init();
        alert('All data cleared successfully!');
    }
}

// Data persistence
function saveData() {
    localStorage.setItem('trainers', JSON.stringify(trainers));
    localStorage.setItem('assignments', JSON.stringify(assignments));
}

// Report generation
function generateWeeklyReport() {
    const output = document.getElementById('reportOutput');
    let html = '<h3>Weekly Schedule Report</h3>';
    
    html += '<table style="width: 100%; border-collapse: collapse; margin-top: 20px;">';
    html += '<tr style="background: #f1f2f6;"><th style="padding: 10px; border: 1px solid #ddd;">Trainer</th>';
    dayNames.forEach(day => {
        html += `<th style="padding: 10px; border: 1px solid #ddd;">${day}</th>`;
    });
    html += '</tr>';
    
    trainers.forEach(trainer => {
        html += `<tr><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${trainer.name}</td>`;
        days.forEach(day => {
            const assignment = assignments.find(a => a.trainerId === trainer.id && a.day === day);
            if (assignment) {
                html += `<td style="padding: 10px; border: 1px solid #ddd; background: #d5f4e6;">
                    ${assignment.schoolName}<br>
                    <small>${assignment.startTime}-${assignment.endTime}</small><br>
                    <small>${assignment.studentCount} students</small>
                </td>`;
            } else {
                html += '<td style="padding: 10px; border: 1px solid #ddd; color: #666;">Free</td>';
            }
        });
        html += '</tr>';
    });
    
    html += '</table>';
    output.innerHTML = html;
}

function generateTrainerReport() {
    const output = document.getElementById('reportOutput');
    let html = '<h3>Trainer Utilization Report</h3>';
    
    html += '<table style="width: 100%; border-collapse: collapse; margin-top: 20px;">';
    html += '<tr style="background: #f1f2f6;"><th style="padding: 10px; border: 1px solid #ddd;">Trainer</th><th style="padding: 10px; border: 1px solid #ddd;">Schools Assigned</th><th style="padding: 10px; border: 1px solid #ddd;">Total Students</th><th style="padding: 10px; border: 1px solid #ddd;">Utilization</th></tr>';
    
    trainers.forEach(trainer => {
        const trainerAssignments = assignments.filter(a => a.trainerId === trainer.id);
        const totalStudents = trainerAssignments.reduce((sum, a) => sum + a.studentCount, 0);
        const utilization = Math.round((trainerAssignments.length / 7) * 100);
        
        html += `<tr>
            <td style="padding: 10px; border: 1px solid #ddd;">${trainer.name}</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${trainerAssignments.length}/7</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${totalStudents}</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${utilization}%</td>
        </tr>`;
    });
    
    html += '</table>';
    output.innerHTML = html;
}

function generateConflictReport() {
    const output = document.getElementById('reportOutput');
    let html = '<h3>Conflict Analysis Report</h3>';
    
    // Check for conflicts (trainers with multiple assignments on same day)
    let conflicts = [];
    trainers.forEach(trainer => {
        days.forEach(day => {
            const dayAssignments = assignments.filter(a => a.trainerId === trainer.id && a.day === day);
            if (dayAssignments.length > 1) {
                conflicts.push({ trainer: trainer.name, day, assignments: dayAssignments });
            }
        });
    });
    
    if (conflicts.length === 0) {
        html += '<p style="color: green;">✅ No scheduling conflicts detected!</p>';
    } else {
        html += '<div style="color: red;">⚠️ Conflicts detected:</div>';
        conflicts.forEach(conflict => {
            html += `<div style="margin: 10px 0; padding: 10px; border: 1px solid #ff7675; background: #ffe0e0;">
                <strong>${conflict.trainer}</strong> on ${conflict.day}: ${conflict.assignments.length} assignments
            </div>`;
        });
    }
    
    output.innerHTML = html;
}

// Initialize app
window.onload = init;

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}