// MindCalm - Comprehensive Anxiety Management Application
class MindCalm {
    constructor() {
        this.currentSection = null;
        this.breathingActive = false;
        this.breathingInterval = null;
        this.currentQuote = 0;
        this.stats = this.loadStats();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupBreathingExercise();
        this.setupMusicPlayer();
        this.updateDashboard();
        this.loadUserPreferences();
    }

    setupEventListeners() {
        // Quick action cards
        document.querySelectorAll('.quick-action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const section = e.currentTarget.dataset.section;
                this.showSection(section);
            });
        });

        // Mood buttons
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        // Anxiety level slider
        const anxietySlider = document.getElementById('anxiety-level');
        const anxietyValue = document.getElementById('anxiety-value');
        if (anxietySlider && anxietyValue) {
            anxietySlider.addEventListener('input', (e) => {
                anxietyValue.textContent = e.target.value;
            });
        }

        // Journal prompts
        document.querySelectorAll('.journal-prompt').forEach(prompt => {
            prompt.addEventListener('click', (e) => {
                const text = e.target.textContent.replace(/"/g, '');
                document.getElementById('journal').value = text + '\n\n';
                document.getElementById('journal').focus();
            });
        });

        // Breathing controls
        document.getElementById('start-breathing')?.addEventListener('click', () => this.startBreathing());
        document.getElementById('pause-breathing')?.addEventListener('click', () => this.pauseBreathing());

        // Emergency breathing
        document.getElementById('start-emergency-breathing')?.addEventListener('click', () => this.startEmergencyBreathing());
        document.getElementById('stop-emergency-breathing')?.addEventListener('click', () => this.stopEmergencyBreathing());
        document.getElementById('start-grounding')?.addEventListener('click', () => this.startGroundingExercise());
        
        // Add click event to emergency breathing circle
        document.querySelector('.emergency-breathing-circle')?.addEventListener('click', () => this.startEmergencyBreathing());
        
        // Add click events to grounding items
        document.querySelectorAll('.grounding-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                item.classList.toggle('completed');
                if (item.classList.contains('completed')) {
                    this.showNotification(`Bagus! Kamu telah menyelesaikan langkah ${index + 1}`, 'success');
                }
            });
        });
        
        // Analytics buttons
        document.getElementById('refresh-analytics')?.addEventListener('click', () => this.loadProgressAnalytics());
        document.getElementById('export-data')?.addEventListener('click', () => this.exportAnalyticsData());
        document.getElementById('share-progress')?.addEventListener('click', () => this.shareProgress());

        // Settings
        document.getElementById('settings-btn')?.addEventListener('click', () => this.showSettings());
        document.getElementById('close-settings')?.addEventListener('click', () => this.hideSettings());
        document.getElementById('theme-toggle')?.addEventListener('click', () => this.toggleTheme());

        // Emergency support
        document.querySelectorAll('[data-strategy="support"]').forEach(card => {
            card.addEventListener('click', () => this.showEmergencySupport());
        });
        document.getElementById('close-emergency')?.addEventListener('click', () => this.hideEmergencySupport());

        // Coping strategies
        document.querySelectorAll('.coping-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const strategy = e.currentTarget.dataset.strategy;
                this.handleCopingStrategy(strategy);
            });
        });

        // Music cards
        document.querySelectorAll('.music-card button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.playMusic(e.currentTarget.closest('.music-card'));
            });
        });

        // Theme selector
        document.getElementById('theme-select')?.addEventListener('change', (e) => {
            this.setTheme(e.target.value);
        });

        // Trigger severity slider
        const triggerSeverity = document.getElementById('trigger-severity');
        const severityValue = document.getElementById('severity-value');
        if (triggerSeverity && severityValue) {
            triggerSeverity.addEventListener('input', (e) => {
                severityValue.textContent = e.target.value;
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case '1': e.preventDefault(); this.showSection('breathing'); break;
                    case '2': e.preventDefault(); this.showSection('mood'); break;
                    case '3': e.preventDefault(); this.showSection('journal'); break;
                    case '4': e.preventDefault(); this.showSection('coping'); break;
                    case '5': e.preventDefault(); this.showSection('attack-helper'); break;
                    case '6': e.preventDefault(); this.showSection('triggers'); break;
                    case '7': e.preventDefault(); this.showSection('progress'); break;
                    case '8': e.preventDefault(); this.showSection('resources'); break;
                    case 's': e.preventDefault(); this.showSettings(); break;
                    case 'h': e.preventDefault(); this.showEmergencySupport(); break;
                }
            }
        });
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section-content').forEach(section => {
            section.classList.remove('active');
            section.classList.add('hidden');
        });

        // Show selected section
        const selectedSection = document.getElementById(sectionName + '-section');
        if (selectedSection) {
            selectedSection.classList.remove('hidden');
            selectedSection.classList.add('active');
        }

        // Update active card
        this.updateActiveCard(sectionName);
        
        // Load specific data for sections
        if (sectionName === 'progress') {
            this.loadProgressAnalytics();
        } else if (sectionName === 'mood') {
            this.showMoodHistory();
        } else if (sectionName === 'journal') {
            this.loadJournalPreview();
        } else if (sectionName === 'triggers') {
            this.showTriggers();
        } else if (sectionName === 'relax-music') {
            // Music section is already loaded
        }
        
        // Always update dashboard
        this.updateDashboard();
    }

    updateActiveCard(sectionName) {
        document.querySelectorAll('.quick-action-card').forEach(card => {
            card.classList.remove('active');
        });
        
        const activeCard = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeCard) {
            activeCard.classList.add('active');
        }
    }

    setupBreathingExercise() {
        const breathingCircle = document.getElementById('breathing-circle');
        const instruction = document.getElementById('breathing-instruction');
        
        if (!breathingCircle || !instruction) return;

        const steps = [
            { text: "Tarik napas perlahan...", duration: 4000, action: "inhale" },
            { text: "Tahan sebentar...", duration: 7000, action: "hold" },
            { text: "Buang napas perlahan...", duration: 8000, action: "exhale" },
            { text: "Istirahat sebentar...", duration: 2000, action: "rest" }
        ];

        let currentStep = 0;
        let isActive = false;

        const updateInstruction = () => {
            if (!isActive) return;
            
            const step = steps[currentStep];
            instruction.querySelector('p:first-child').textContent = step.text;
            
            // Update circle animation based on step
            breathingCircle.className = `breathing-circle ${step.action}`;
            
            setTimeout(() => {
                if (isActive) {
                    currentStep = (currentStep + 1) % steps.length;
                    updateInstruction();
                }
            }, step.duration);
        };

        this.startBreathing = () => {
            isActive = true;
            breathingCircle.classList.add('active');
            breathingCircle.classList.remove('paused');
            updateInstruction();
            this.updateStats('breathing');
        };

        this.pauseBreathing = () => {
            isActive = false;
            breathingCircle.classList.remove('active');
            breathingCircle.classList.add('paused');
        };
    }

    startEmergencyBreathing() {
        const circle = document.querySelector('.emergency-breathing-circle');
        const instruction = document.getElementById('emergency-instruction');
        const startBtn = document.getElementById('start-emergency-breathing');
        const stopBtn = document.getElementById('stop-emergency-breathing');
        
        if (!circle || !instruction) return;

        this.stopEmergencyBreathing(); // Stop any existing animation

        // Track usage
        this.trackEmergencyBreathing();

        // Update button states
        if (startBtn) startBtn.classList.add('hidden');
        if (stopBtn) stopBtn.classList.remove('hidden');

        // Fase: expand (tarik napas), hold (tahan), shrink (buang napas), rest (istirahat)
        const steps = [
            { text: "Tarik napas dalam-dalam...", duration: 4000, class: "expand", circleText: "TARIK" },
            { text: "Tahan...", duration: 4000, class: "hold", circleText: "TAHAN" },
            { text: "Buang napas perlahan...", duration: 6000, class: "shrink", circleText: "BUANG" },
            { text: "Istirahat...", duration: 2000, class: "rest", circleText: "ISTIRAHAT" }
        ];

        let currentStep = 0;
        let isActive = true;
        let animationTimer = null;

        const updateEmergencyBreathing = () => {
            if (!isActive) return;
            
            const step = steps[currentStep];
            instruction.textContent = step.text;
            
            // Update breathing status
            const statusElement = document.getElementById('breathing-status');
            if (statusElement) {
                const cycleCount = Math.floor(currentStep / 4) + 1;
                statusElement.textContent = `Siklus ${cycleCount} - ${step.text}`;
            }
            
            // Update progress dots
            document.querySelectorAll('.breathing-dot').forEach((dot, index) => {
                dot.classList.remove('active', 'completed');
                if (index < currentStep) {
                    dot.classList.add('completed');
                } else if (index === currentStep) {
                    dot.classList.add('active');
                }
            });
            
            // Remove all previous classes
            circle.classList.remove('expand', 'hold', 'shrink', 'rest');
            
            // Add current step class with smooth transition
            requestAnimationFrame(() => {
                circle.classList.add(step.class);
                circle.textContent = step.circleText;
            });
            
            // Schedule next step with slight delay for smoother transition
            animationTimer = setTimeout(() => {
                if (isActive) {
                    currentStep = (currentStep + 1) % steps.length;
                    updateEmergencyBreathing();
                }
            }, step.duration + 200); // Add 200ms delay for smoother transition
        };

        // Start the breathing cycle
        updateEmergencyBreathing();
        
        // Store reference for stopping
        this.currentBreathingAnimation = {
            isActive: true,
            timer: animationTimer,
            stop: () => {
            isActive = false;
                if (animationTimer) {
                    clearTimeout(animationTimer);
                }
                circle.classList.remove('expand', 'hold', 'shrink', 'rest');
                circle.classList.add('rest');
                circle.textContent = "SELESAI";
            instruction.textContent = "Pernapasan darurat selesai";
                
                // Reset breathing status
                const statusElement = document.getElementById('breathing-status');
                if (statusElement) {
                    statusElement.textContent = "Siap untuk memulai";
                }
                
                // Reset progress dots
                document.querySelectorAll('.breathing-dot').forEach(dot => {
                    dot.classList.remove('active', 'completed');
                });
                
                // Reset button states
                if (startBtn) startBtn.classList.remove('hidden');
                if (stopBtn) stopBtn.classList.add('hidden');
            }
        };
        
        // Auto-stop after 5 minutes
        setTimeout(() => {
            if (this.currentBreathingAnimation && this.currentBreathingAnimation.isActive) {
                this.currentBreathingAnimation.stop();
            }
        }, 300000);
    }

    stopEmergencyBreathing() {
        if (this.currentBreathingAnimation) {
            this.currentBreathingAnimation.stop();
            this.currentBreathingAnimation = null;
        }
    }

    saveTrigger() {
        const name = document.getElementById('trigger-name').value.trim();
        const category = document.getElementById('trigger-category').value;
        const severity = document.getElementById('trigger-severity').value;
        const strategy = document.getElementById('trigger-strategy').value.trim();
        
        if (!name || !category) {
            this.showNotification('Isi nama dan kategori trigger', 'warning');
            return;
        }

        const trigger = {
            id: Date.now(),
            name: name,
            category: category,
            severity: parseInt(severity),
            strategy: strategy,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('id-ID')
        };

        const triggers = this.loadTriggers();
        triggers.push(trigger);
        localStorage.setItem('anxietyTriggers', JSON.stringify(triggers));

        // Clear form
        document.getElementById('trigger-name').value = '';
        document.getElementById('trigger-category').value = '';
        document.getElementById('trigger-severity').value = '5';
        document.getElementById('trigger-strategy').value = '';
        document.getElementById('severity-value').textContent = '5';

        this.showTriggers();
        this.showNotification('Trigger berhasil disimpan!', 'success');
    }

    loadTriggers() {
        return JSON.parse(localStorage.getItem('anxietyTriggers') || '[]');
    }

    showTriggers() {
        const container = document.getElementById('trigger-list');
        const triggers = this.loadTriggers();
        
        if (!container) return;

        if (triggers.length === 0) {
            container.innerHTML = '<p class="text-gray-500 italic">Belum ada trigger tersimpan</p>';
            return;
        }

        container.innerHTML = triggers.map(trigger => `
            <div class="bg-white p-4 rounded-lg border-l-4 border-orange-500 shadow-sm">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="font-semibold text-gray-800">${trigger.name}</h4>
                    <span class="text-sm text-gray-500">${trigger.date}</span>
                </div>
                <div class="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    <span>Kategori: ${this.getCategoryName(trigger.category)}</span>
                    <span>Keparahan: ${trigger.severity}/10</span>
                </div>
                ${trigger.strategy ? `<p class="text-sm text-gray-600">Strategi: ${trigger.strategy}</p>` : ''}
                <div class="flex space-x-2 mt-3">
                    <button onclick="editTrigger(${trigger.id})" class="text-blue-600 hover:text-blue-700 text-sm">
                        <i class="fas fa-edit mr-1"></i>Edit
                    </button>
                    <button onclick="deleteTrigger(${trigger.id})" class="text-red-600 hover:text-red-700 text-sm">
                        <i class="fas fa-trash mr-1"></i>Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }

    getCategoryName(category) {
        const categories = {
            'social': 'Situasi Sosial',
            'work': 'Pekerjaan/Studi',
            'health': 'Kesehatan',
            'financial': 'Keuangan',
            'relationship': 'Hubungan',
            'environment': 'Lingkungan',
            'memory': 'Memori/Masa Lalu',
            'uncertainty': 'Ketidakpastian',
            'other': 'Lainnya'
        };
        return categories[category] || category;
    }

    saveMood() {
        const mood = document.querySelector('.mood-btn.active')?.dataset.mood;
        const anxietyLevel = parseInt(document.getElementById('anxiety-level').value);
        const note = document.getElementById('mood-note').value;
        
        if (!mood) {
            this.showNotification('Pilih mood terlebih dahulu', 'warning');
            return;
        }

        const moodData = {
            mood: mood,
            anxiety: anxietyLevel,
            note: note,
            timestamp: new Date().toISOString(),
            symptoms: Array.from(document.querySelectorAll('.symptom-checkbox:checked')).map(cb => cb.value),
            copingStrategies: Array.from(document.querySelectorAll('.coping-checkbox:checked')).map(cb => cb.value)
        };
        
        const moodHistory = this.loadMoodHistory();
        moodHistory.push(moodData);
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
        
        this.showNotification('Mood berhasil disimpan!', 'success');
        this.showMoodHistory();
        this.updateDashboard(); // Update dashboard
        this.loadProgressAnalytics(); // Update analytics if on progress section
    }

    loadMoodHistory() {
        return JSON.parse(localStorage.getItem('moodHistory') || '[]');
    }

    showMoodHistory() {
        const container = document.getElementById('mood-history');
        const history = this.loadMoodHistory();
        
        if (!container) return;

        if (history.length === 0) {
            container.innerHTML = '<p class="text-gray-500 italic">Belum ada riwayat mood</p>';
            return;
        }

        const recentHistory = history.slice(-10).reverse();
        container.innerHTML = recentHistory.map((entry, idx) => `
            <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-blue-500 flex flex-col gap-2">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center space-x-2">
                        <span class="text-2xl">${entry.emoji}</span>
                        <span class="font-semibold text-gray-800">${entry.mood}</span>
                        <span class="text-sm bg-red-100 text-red-700 px-2 py-1 rounded">${entry.anxietyLevel}/10</span>
                    </div>
                    <span class="text-sm text-gray-500">${entry.date} ${entry.time}</span>
                </div>
                ${entry.symptoms && entry.symptoms.length > 0 ? `<p class="text-sm text-gray-600 mb-1"><strong>Gejala:</strong> ${entry.symptoms.join(', ')}</p>` : ''}
                ${entry.copingStrategies && entry.copingStrategies.length > 0 ? `<p class="text-sm text-gray-600 mb-1"><strong>Strategi:</strong> ${entry.copingStrategies.join(', ')}</p>` : ''}
                ${entry.note ? `<p class="text-gray-600 text-sm">${entry.note}</p>` : ''}
                <div class="flex gap-2 mt-2">
                  <button class="edit-mood-btn bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs" data-idx="${history.length-1-idx}"><i class="fas fa-edit mr-1"></i>Edit</button>
                  <button class="delete-mood-btn bg-red-100 text-red-700 px-2 py-1 rounded text-xs" data-idx="${history.length-1-idx}"><i class="fas fa-trash mr-1"></i>Hapus</button>
                </div>
            </div>
        `).join('');

        // Add event listeners for edit/delete
        container.querySelectorAll('.edit-mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.dataset.idx);
                this.openEditMoodModal(idx);
            });
        });
        container.querySelectorAll('.delete-mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.dataset.idx);
                this.deleteMood(idx);
            });
        });
    }

    openEditMoodModal(idx) {
        const history = this.loadMoodHistory();
        const entry = history[idx];
        if (!entry) return;
        document.getElementById('edit-mood-mood').value = entry.mood;
        document.getElementById('edit-mood-anxiety').value = entry.anxietyLevel;
        document.getElementById('edit-mood-note').value = entry.note || '';
        document.getElementById('edit-mood-modal').classList.remove('hidden');
        document.getElementById('edit-mood-modal').dataset.idx = idx;
    }

    closeEditMoodModal() {
        document.getElementById('edit-mood-modal').classList.add('hidden');
        document.getElementById('edit-mood-modal').dataset.idx = '';
    }

    saveEditMood() {
        const idx = parseInt(document.getElementById('edit-mood-modal').dataset.idx);
        const history = this.loadMoodHistory();
        if (isNaN(idx) || !history[idx]) return;
        history[idx].mood = document.getElementById('edit-mood-mood').value;
        history[idx].anxietyLevel = parseInt(document.getElementById('edit-mood-anxiety').value);
        history[idx].note = document.getElementById('edit-mood-note').value;
        localStorage.setItem('moodHistory', JSON.stringify(history));
        this.closeEditMoodModal();
        this.showMoodHistory();
        this.showNotification('Mood berhasil diedit!', 'success');
    }

    deleteMood(idx) {
        if (!confirm('Yakin ingin menghapus entri ini?')) return;
        const history = this.loadMoodHistory();
        history.splice(idx, 1);
        localStorage.setItem('moodHistory', JSON.stringify(history));
        this.showMoodHistory();
        this.showNotification('Mood berhasil dihapus!', 'success');
    }

    saveJournal() {
        const journalText = document.getElementById('journal').value.trim();
        const worstTime = document.getElementById('worst-time').value;
        const attackDuration = document.getElementById('attack-duration').value;
        
        if (!journalText) {
            this.showNotification('Tulis jurnal terlebih dahulu', 'warning');
            return;
        }

        const journalData = {
            text: journalText,
            worstTime: worstTime,
            attackDuration: attackDuration,
            timestamp: new Date().toISOString()
        };

        const journals = this.loadJournals();
        journals.push(journalData);
        localStorage.setItem('journalEntries', JSON.stringify(journals));

        this.showNotification('Jurnal berhasil disimpan!', 'success');
        document.getElementById('journal').value = '';
        this.loadJournalPreview();
        this.updateDashboard(); // Update dashboard
        this.loadProgressAnalytics(); // Update analytics if on progress section
    }

    loadJournals() {
        return JSON.parse(localStorage.getItem('journalEntries') || '[]');
    }

    loadJournalPreview() {
        const preview = document.getElementById('journal-preview');
        const journals = this.loadJournals();
        
        if (!preview) return;

        if (journals.length === 0) {
            preview.innerHTML = '<p class="text-gray-500 italic">Belum ada jurnal tersimpan</p>';
            return;
        }

        const latestJournal = journals[journals.length - 1];
        const truncatedText = latestJournal.text.length > 200 
            ? latestJournal.text.substring(0, 200) + '...' 
            : latestJournal.text;
        
        preview.innerHTML = `
            <div class="space-y-2">
                <p class="text-gray-600 text-sm">${truncatedText}</p>
                <p class="text-xs text-gray-400">${latestJournal.date} ${latestJournal.time}</p>
                ${latestJournal.worstTime ? `<p class="text-xs text-purple-600">Waktu terburuk: ${latestJournal.worstTime}</p>` : ''}
                ${latestJournal.attackDuration ? `<p class="text-xs text-purple-600">Durasi: ${latestJournal.attackDuration}</p>` : ''}
            </div>
        `;
    }

    analyzePatterns() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        
        if (moodHistory.length === 0 && journals.length === 0) {
            this.showNotification('Belum ada data untuk dianalisis', 'warning');
            return;
        }

        // Analyze anxiety patterns
        const anxietyLevels = moodHistory.map(entry => entry.anxietyLevel);
        const avgAnxiety = anxietyLevels.length > 0 ? 
            (anxietyLevels.reduce((a, b) => a + b, 0) / anxietyLevels.length).toFixed(1) : '0';

        // Find most common symptoms
        const allSymptoms = moodHistory.flatMap(entry => entry.symptoms);
        const symptomCounts = {};
        allSymptoms.forEach(symptom => {
            symptomCounts[symptom] = (symptomCounts[symptom] || 0) + 1;
        });
        const mostCommonSymptom = Object.keys(symptomCounts).length > 0 ?
            Object.keys(symptomCounts).reduce((a, b) => symptomCounts[a] > symptomCounts[b] ? a : b) : 'Tidak ada';

        // Find most effective coping strategy
        const allCoping = moodHistory.flatMap(entry => entry.copingStrategies);
        const copingCounts = {};
        allCoping.forEach(strategy => {
            copingCounts[strategy] = (copingCounts[strategy] || 0) + 1;
        });
        const mostEffectiveCoping = Object.keys(copingCounts).length > 0 ?
            Object.keys(copingCounts).reduce((a, b) => copingCounts[a] > copingCounts[b] ? a : b) : 'Tidak ada';

        // Update stats
        document.getElementById('avg-anxiety').textContent = `${avgAnxiety}/10`;
        document.getElementById('common-symptom').textContent = mostCommonSymptom;
        document.getElementById('best-coping').textContent = mostEffectiveCoping;

        this.showNotification('Analisis pola selesai!', 'success');
    }

    handleCopingStrategy(strategy) {
        switch(strategy) {
            case 'breathing':
                this.showSection('breathing');
                this.startBreathing();
                break;
            case 'grounding':
                this.startGroundingExercise();
                break;
            case 'progressive':
                this.startProgressiveRelaxation();
                break;
            case 'mindfulness':
                this.startMindfulnessExercise();
                break;
            case 'distraction':
                this.showDistractionActivities();
                break;
            case 'support':
                this.showEmergencySupport();
                break;
        }
    }

    startGroundingExercise() {
        const steps = [
            { title: "5 Hal yang Kamu Lihat", description: "Sebutkan 5 benda yang bisa kamu lihat di sekitarmu" },
            { title: "4 Hal yang Kamu Dengar", description: "Sebutkan 4 suara yang bisa kamu dengar" },
            { title: "3 Hal yang Kamu Sentuh", description: "Sebutkan 3 benda yang bisa kamu sentuh" },
            { title: "2 Hal yang Kamu Cium", description: "Sebutkan 2 aroma yang bisa kamu cium" },
            { title: "1 Hal yang Kamu Rasa", description: "Sebutkan 1 rasa yang bisa kamu rasakan" }
        ];

        this.showExerciseModal('5-4-3-2-1 Grounding', steps, 'grounding');
    }

    startProgressiveRelaxation() {
        const steps = [
            { title: "Kepala dan Wajah", description: "Tegangkan otot kepala dan wajah selama 5 detik, lalu rileks" },
            { title: "Leher dan Bahu", description: "Tegangkan otot leher dan bahu selama 5 detik, lalu rileks" },
            { title: "Lengan dan Tangan", description: "Tegangkan otot lengan dan tangan selama 5 detik, lalu rileks" },
            { title: "Dada dan Perut", description: "Tegangkan otot dada dan perut selama 5 detik, lalu rileks" },
            { title: "Punggung", description: "Tegangkan otot punggung selama 5 detik, lalu rileks" },
            { title: "Paha", description: "Tegangkan otot paha selama 5 detik, lalu rileks" },
            { title: "Betis dan Kaki", description: "Tegangkan otot betis dan kaki selama 5 detik, lalu rileks" }
        ];

        this.showExerciseModal('Relaksasi Otot Progresif', steps, 'progressive');
    }

    startMindfulnessExercise() {
        const steps = [
            { title: "Duduk Nyaman", description: "Duduk dengan nyaman, punggung tegak tapi rileks" },
            { title: "Fokus pada Napas", description: "Perhatikan napas kamu, tanpa mencoba mengubahnya" },
            { title: "Perhatikan Pikiran", description: "Ketika pikiran muncul, akui dan biarkan berlalu" },
            { title: "Kembali ke Napas", description: "Kembalilah fokus pada napas setiap kali pikiran mengganggu" },
            { title: "Berlatih dengan Sabar", description: "Terus berlatih dengan sabar, tidak ada yang sempurna" }
        ];

        this.showExerciseModal('Mindfulness Meditation', steps, 'mindfulness');
    }

    showExerciseModal(title, steps, type) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-xl font-bold text-gray-800">${title}</h3>
                    <button class="close-modal text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div class="exercise-content">
                    <div class="text-center mb-6">
                        <div class="exercise-circle w-20 h-20 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">1</div>
                        <h4 class="text-lg font-semibold mb-2">${steps[0].title}</h4>
                        <p class="text-gray-600">${steps[0].description}</p>
                    </div>
                    <div class="flex justify-center space-x-4">
                        <button class="prev-step bg-gray-500 text-white px-4 py-2 rounded-lg disabled:opacity-50" disabled>Sebelumnya</button>
                        <button class="next-step bg-blue-600 text-white px-4 py-2 rounded-lg">Selanjutnya</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        
        let currentStep = 0;
        const circle = modal.querySelector('.exercise-circle');
        const titleEl = modal.querySelector('h4');
        const descEl = modal.querySelector('p');
        const prevBtn = modal.querySelector('.prev-step');
        const nextBtn = modal.querySelector('.next-step');

        const updateStep = () => {
            const step = steps[currentStep];
            circle.textContent = currentStep + 1;
            titleEl.textContent = step.title;
            descEl.textContent = step.description;
            
            prevBtn.disabled = currentStep === 0;
            nextBtn.textContent = currentStep === steps.length - 1 ? 'Selesai' : 'Selanjutnya';
        };

        prevBtn.addEventListener('click', () => {
            if (currentStep > 0) {
                currentStep--;
                updateStep();
            }
        });

        nextBtn.addEventListener('click', () => {
            if (currentStep < steps.length - 1) {
                currentStep++;
                updateStep();
            } else {
                modal.remove();
                this.showNotification('Latihan selesai! Bagus sekali!', 'success');
                this.updateStats('coping');
            }
        });

        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showDistractionActivities() {
        const activities = [
            { name: "Menggambar", icon: "🎨", description: "Ekspresikan diri melalui seni" },
            { name: "Mendengarkan Musik", icon: "🎵", description: "Pilih lagu favorit kamu" },
            { name: "Bermain Game", icon: "🎮", description: "Game ringan untuk mengalihkan pikiran" },
            { name: "Membaca", icon: "📚", description: "Baca buku atau artikel menarik" },
            { name: "Menonton Video", icon: "📺", description: "Tonton konten yang menghibur" },
            { name: "Berjalan-jalan", icon: "🚶", description: "Jalan santai di sekitar rumah" },
            { name: "Memasak", icon: "👨‍🍳", description: "Buat makanan favorit kamu" },
            { name: "Berkebun", icon: "🌱", description: "Rawat tanaman atau berkebun" }
        ];

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-xl font-bold text-gray-800">Aktivitas Distraksi Positif</h3>
                    <button class="close-modal text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    ${activities.map(activity => `
                        <div class="activity-card bg-gradient-to-br from-blue-400 to-blue-600 p-4 rounded-xl text-white text-center cursor-pointer hover:scale-105 transition-transform">
                            <div class="text-3xl mb-2">${activity.icon}</div>
                            <h4 class="font-semibold mb-1">${activity.name}</h4>
                            <p class="text-blue-100 text-xs">${activity.description}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    playMusic(card) {
        const button = card.querySelector('button');
        const icon = button.querySelector('i');
        
        if (icon.classList.contains('fa-play')) {
            icon.classList.remove('fa-play');
            icon.classList.add('fa-pause');
            button.textContent = 'Jeda';
            this.showNotification('Musik mulai diputar', 'info');
        } else {
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
            button.textContent = 'Putar';
            this.showNotification('Musik dijeda', 'info');
        }
    }

    showQuote() {
        const quotes = [
            { text: "Kamu cukup. Kamu berharga. Kamu pantas bahagia.", author: "MindCalm" },
            { text: "Hari ini mungkin berat, tapi kamu lebih kuat dari itu.", author: "MindCalm" },
            { text: "Tenang aja, kamu sedang dalam proses. Itu sudah luar biasa.", author: "MindCalm" },
            { text: "Napas pelan-pelan. Kamu gak sendirian.", author: "MindCalm" },
            { text: "Gagal bukan akhir. Istirahat sebentar, lalu lanjut.", author: "MindCalm" },
            { text: "Setiap langkah kecil adalah kemajuan yang berarti.", author: "MindCalm" },
            { text: "Kamu tidak sendirian dalam perjalanan ini.", author: "MindCalm" },
            { text: "Percaya pada dirimu sendiri, kamu lebih kuat dari yang kamu kira.", author: "MindCalm" },
            { text: "Hari ini adalah kesempatan baru untuk menjadi lebih baik.", author: "MindCalm" },
            { text: "Kamu layak mendapatkan kedamaian dan kebahagiaan.", author: "MindCalm" }
        ];

        const quoteEl = document.getElementById('quote');
        const authorEl = document.getElementById('quote-author');
        
        if (quoteEl && authorEl) {
            const quote = quotes[this.currentQuote];
            quoteEl.textContent = quote.text;
            authorEl.textContent = `— ${quote.author}`;
        }
    }

    refreshQuote() {
        const quotes = [
            { text: "Kamu cukup. Kamu berharga. Kamu pantas bahagia.", author: "MindCalm" },
            { text: "Hari ini mungkin berat, tapi kamu lebih kuat dari itu.", author: "MindCalm" },
            { text: "Tenang aja, kamu sedang dalam proses. Itu sudah luar biasa.", author: "MindCalm" },
            { text: "Napas pelan-pelan. Kamu gak sendirian.", author: "MindCalm" },
            { text: "Gagal bukan akhir. Istirahat sebentar, lalu lanjut.", author: "MindCalm" },
            { text: "Setiap langkah kecil adalah kemajuan yang berarti.", author: "MindCalm" },
            { text: "Kamu tidak sendirian dalam perjalanan ini.", author: "MindCalm" },
            { text: "Percaya pada dirimu sendiri, kamu lebih kuat dari yang kamu kira.", author: "MindCalm" },
            { text: "Hari ini adalah kesempatan baru untuk menjadi lebih baik.", author: "MindCalm" },
            { text: "Kamu layak mendapatkan kedamaian dan kebahagiaan.", author: "MindCalm" }
        ];

        this.currentQuote = (this.currentQuote + 1) % quotes.length;
        this.showQuote();
        this.showNotification('Kata baru telah dimuat', 'info');
    }

    loadStats() {
        const stats = JSON.parse(localStorage.getItem('mindcalmStats') || '{}');
        return {
            breathing: stats.breathing || 0,
            mood: stats.mood || 0,
            journal: stats.journal || 0,
            streak: stats.streak || 0,
            lastVisit: stats.lastVisit || null
        };
    }

    updateStats(type) {
        this.stats[type]++;
        
        // Update streak
        const today = new Date().toDateString();
        if (this.stats.lastVisit !== today) {
            this.stats.streak++;
            this.stats.lastVisit = today;
        }
        
        localStorage.setItem('mindcalmStats', JSON.stringify(this.stats));
        this.updateDashboard();
    }

    updateDashboard() {
        this.updateDashboardStats();
        this.updateDashboardTrends();
    }

    updateDashboardStats() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        
        // Update dashboard stats - hanya data yang benar-benar ada
        if (moodHistory.length > 0) {
            const totalAnxiety = moodHistory.reduce((sum, mood) => sum + (mood.anxiety || 0), 0);
            const avgAnxiety = (totalAnxiety / moodHistory.length).toFixed(1);
            document.getElementById('dashboard-avg-anxiety').textContent = `${avgAnxiety}/10`;
        } else {
            document.getElementById('dashboard-avg-anxiety').textContent = '-';
        }
        
        // Mood count - dari mood tracker
        document.getElementById('dashboard-mood-count').textContent = moodHistory.length;
        
        // Journal count - dari jurnal
        document.getElementById('dashboard-journal-count').textContent = journals.length;
        
        // Emergency breathing count - dari localStorage tracking
        const breathingCount = localStorage.getItem('emergencyBreathingCount') || 0;
        document.getElementById('dashboard-breathing-count').textContent = breathingCount;
    }

    getBestCopingStrategy(moodHistory) {
        // Simplified - not needed for basic dashboard
        return '-';
    }

    calculateStreak(moodHistory) {
        // Simplified - not needed for basic dashboard
        return 0;
    }

    updateDashboardTrends() {
        // Simplified - no trends for now since we only have basic data
        return;
    }

    // Track emergency breathing usage
    trackEmergencyBreathing() {
        const currentCount = parseInt(localStorage.getItem('emergencyBreathingCount') || 0);
        localStorage.setItem('emergencyBreathingCount', currentCount + 1);
        this.updateDashboard();
    }

    showSettings() {
        const modal = document.getElementById('settings-modal');
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.add('show'), 10);
    }

    hideSettings() {
        const modal = document.getElementById('settings-modal');
        modal.classList.remove('show');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }

    showEmergencySupport() {
        const modal = document.getElementById('emergency-modal');
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.add('show'), 10);
    }

    hideEmergencySupport() {
        const modal = document.getElementById('emergency-modal');
        modal.classList.remove('show');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }

    toggleTheme() {
        const body = document.body;
        const icon = document.querySelector('#theme-toggle i');
        
        if (body.classList.contains('dark')) {
            body.classList.remove('dark');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
            localStorage.setItem('theme', 'light');
        } else {
            body.classList.add('dark');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
            localStorage.setItem('theme', 'dark');
        }
    }

    setTheme(theme) {
        const body = document.body;
        const icon = document.querySelector('#theme-toggle i');
        
        if (theme === 'dark') {
            body.classList.add('dark');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            body.classList.remove('dark');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
        
        localStorage.setItem('theme', theme);
    }

    loadUserPreferences() {
        const theme = localStorage.getItem('theme') || 'light';
        this.setTheme(theme);
        
        // Load notification preferences
        const breathingReminder = localStorage.getItem('breathingReminder') === 'true';
        const moodReminder = localStorage.getItem('moodReminder') === 'true';
        const journalReminder = localStorage.getItem('journalReminder') === 'true';
        
        document.getElementById('breathing-reminder').checked = breathingReminder;
        document.getElementById('mood-reminder').checked = moodReminder;
        document.getElementById('journal-reminder').checked = journalReminder;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm transform translate-x-full transition-transform duration-300`;
        
        const colors = {
            success: 'bg-green-500 text-white',
            warning: 'bg-yellow-500 text-white',
            error: 'bg-red-500 text-white',
            info: 'bg-blue-500 text-white'
        };
        
        notification.className += ` ${colors[type]}`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'warning' ? 'exclamation-triangle' : type === 'error' ? 'times' : 'info'}-circle"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    clearAllData() {
        if (confirm('Yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
            localStorage.clear();
            this.stats = { breathing: 0, mood: 0, journal: 0, streak: 0, lastVisit: null };
            this.updateDashboard();
            this.showMoodHistory();
            this.loadJournalPreview();
            this.showNotification('Semua data telah dihapus', 'info');
        }
    }

    playSelfsootheAudio(type) {
        const ids = {
            grounding: 'audio-grounding',
            affirmation: 'audio-affirmation',
            bodyscan: 'audio-bodyscan',
        };
        // Pause all audios first
        Object.values(ids).forEach(id => {
            const audio = document.getElementById(id);
            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }
        });
        const audio = document.getElementById(ids[type]);
        if (audio) {
            audio.play();
            this.showNotification('Audio instruksi diputar', 'info');
        }
    }

    loadProgressAnalytics() {
        console.log('=== loadProgressAnalytics called ===');
        this.updateAnalyticsSummary();
        this.updateAnxietyChart();
        this.updateMoodTrends();
        this.updateMonthlyProgress();
        this.updateInsightsAndRecommendations();
        this.updateProgressTracking();
        console.log('=== loadProgressAnalytics completed ===');
    }

    updateProgressTracking() {
        const moodHistory = this.loadMoodHistory();
        const canvas = document.getElementById('progress-trend-chart');
        
        // Set canvas size to be responsive
        const container = canvas.parentElement;
        canvas.width = container.clientWidth;
        canvas.height = 80;
        
        if (moodHistory.length < 14) {
            // Tidak cukup data untuk 4 minggu
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // Tampilkan pesan yang lebih user-friendly
            const labels = document.getElementById('progress-trend-labels');
            labels.innerHTML = `
                <div class="progress-label">
                    <div class="font-semibold text-blue-600">Minggu 1</div>
                    <div class="progress-value">Belum cukup data</div>
                    <div class="progress-trend">-</div>
                </div>
                <div class="progress-label">
                    <div class="font-semibold text-blue-600">Minggu 2</div>
                    <div class="progress-value">Belum cukup data</div>
                    <div class="progress-trend">-</div>
                </div>
                <div class="progress-label">
                    <div class="font-semibold text-blue-600">Minggu 3</div>
                    <div class="progress-value">Belum cukup data</div>
                    <div class="progress-trend">-</div>
                </div>
                <div class="progress-label">
                    <div class="font-semibold text-blue-600">Minggu 4</div>
                    <div class="progress-value">Belum cukup data</div>
                    <div class="progress-trend">-</div>
                </div>
            `;
            return;
        }
        
        // Ambil data anxiety harian (hanya angka)
        const allAnxiety = moodHistory.map(m => {
            const anxietyValue = m.anxietyLevel || m.anxiety;
            return typeof anxietyValue === 'number' ? anxietyValue : null;
        }).filter(x => x !== null);
        
        // Hitung rata-rata anxiety per minggu (4 minggu terakhir)
        const weeks = [];
        for (let i = 0; i < 4; i++) {
            const end = allAnxiety.length - i * 7;
            const start = Math.max(0, end - 7);
            if (end - start < 7) break;
            const weekData = allAnxiety.slice(start, end);
            const weekAvg = weekData.reduce((sum, val) => sum + val, 0) / weekData.length;
            weeks.unshift({
                label: `Minggu ${4 - i}`,
                value: weekAvg,
                trend: i > 0 ? (weekAvg < weeks[0]?.value ? 'membaik' : weekAvg > weeks[0]?.value ? 'memburuk' : 'stabil') : 'stabil'
            });
        }
        
        // Render grafik progress yang mudah dipahami
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const w = canvas.width;
        const h = canvas.height;
        const margin = 20;
        const chartWidth = w - 2 * margin;
        const chartHeight = h - 2 * margin;
        
        // Draw grid lines
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = margin + (i * chartHeight / 4);
            ctx.beginPath();
            ctx.moveTo(margin, y);
            ctx.lineTo(w - margin, y);
            ctx.stroke();
        }
        
        // Draw progress bars
        if (weeks.length > 0) {
            const barWidth = chartWidth / weeks.length;
            const maxAnxiety = Math.max(...weeks.map(w => w.value));
            
            weeks.forEach((week, i) => {
                const x = margin + (i * barWidth);
                const barHeight = (week.value / maxAnxiety) * chartHeight;
                const y = margin + chartHeight - barHeight;
                
                // Color based on trend
                let color = '#6b7280'; // default gray
                if (week.trend === 'membaik') color = '#10b981'; // green
                else if (week.trend === 'memburuk') color = '#ef4444'; // red
                else color = '#3b82f6'; // blue
                
                // Draw bar
                ctx.fillStyle = color;
                ctx.fillRect(x + 2, y, barWidth - 4, barHeight);
                
                // Add border
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.strokeRect(x + 2, y, barWidth - 4, barHeight);
            });
        }
        
        // Update labels with anxiety values and trends
        const labels = document.getElementById('progress-trend-labels');
        labels.innerHTML = weeks.map(week => {
            const trendIcon = week.trend === 'membaik' ? '📈' : week.trend === 'memburuk' ? '📉' : '➡️';
            return `
                <div class="progress-label">
                    <div class="font-semibold text-blue-600">${week.label}</div>
                    <div class="progress-value">${week.value.toFixed(1)}/10</div>
                    <div class="progress-trend">${trendIcon} ${week.trend}</div>
                </div>
            `;
        }).join('');
    }

    updateAnalyticsSummary() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        const breathingCount = localStorage.getItem('emergencyBreathingCount') || 0;
        
        console.log('=== DEBUG updateAnalyticsSummary ===');
        console.log('Mood History Length:', moodHistory.length);
        console.log('Mood History Data:', moodHistory);
        console.log('LocalStorage moodHistory:', localStorage.getItem('moodHistory'));
        
        // Calculate average anxiety - pastikan data ada
        if (moodHistory.length > 0) {
            // Gunakan anxietyLevel jika ada, fallback ke anxiety
            const validAnxiety = moodHistory.filter(mood => {
                const anxietyValue = mood.anxietyLevel || mood.anxiety;
                console.log('Checking mood:', mood, 'anxietyValue:', anxietyValue);
                return typeof anxietyValue === 'number' && anxietyValue > 0;
            });
            console.log('Valid Anxiety Data:', validAnxiety);
            
            if (validAnxiety.length > 0) {
                const totalAnxiety = validAnxiety.reduce((sum, mood) => {
                    const anxietyValue = mood.anxietyLevel || mood.anxiety;
                    return sum + (anxietyValue || 0);
                }, 0);
                const avgAnxiety = (totalAnxiety / validAnxiety.length).toFixed(1);
                console.log('Total Anxiety:', totalAnxiety, 'Count:', validAnxiety.length, 'Average:', avgAnxiety);
                
                const avgElement = document.getElementById('avg-anxiety');
                console.log('Found avg-anxiety element:', avgElement);
                if (avgElement) {
                    avgElement.textContent = `${avgAnxiety}/10`;
                    console.log('Updated avg-anxiety element with:', `${avgAnxiety}/10`);
                } else {
                    console.error('Element avg-anxiety not found!');
                    console.log('All elements with id containing "anxiety":', document.querySelectorAll('[id*="anxiety"]'));
                }
            } else {
                console.log('No valid anxiety data found');
                const avgElement = document.getElementById('avg-anxiety');
                if (avgElement) {
                    avgElement.textContent = '-';
                }
            }
        } else {
            console.log('No mood history data');
            const avgElement = document.getElementById('avg-anxiety');
            if (avgElement) {
                avgElement.textContent = '-';
            }
        }

        // Update counts
        const moodElement = document.getElementById('mood-count');
        const journalElement = document.getElementById('journal-count');
        const breathingElement = document.getElementById('breathing-count');
        
        console.log('Found elements:', {
            mood: moodElement,
            journal: journalElement,
            breathing: breathingElement
        });
        
        if (moodElement) moodElement.textContent = moodHistory.length;
        if (journalElement) journalElement.textContent = journals.length;
        if (breathingElement) breathingElement.textContent = breathingCount;
        
        console.log('Updated counts - Mood:', moodHistory.length, 'Journal:', journals.length, 'Breathing:', breathingCount);
        console.log('=== END DEBUG ===');
    }

    updateMonthlyProgress() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        const breathingCount = localStorage.getItem('emergencyBreathingCount') || 0;
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        // Filter data for current month
        const currentMonthMoods = moodHistory.filter(mood => {
            const moodDate = new Date(mood.timestamp);
            return moodDate.getMonth() === currentMonth && moodDate.getFullYear() === currentYear;
        });
        
        const currentMonthJournals = journals.filter(journal => {
            const journalDate = new Date(journal.timestamp);
            return journalDate.getMonth() === currentMonth && journalDate.getFullYear() === currentYear;
        });
        
        // Update monthly counts
        document.getElementById('monthly-mood-count').textContent = currentMonthMoods.length;
        document.getElementById('monthly-journal-count').textContent = currentMonthJournals.length;
        document.getElementById('monthly-breathing-count').textContent = breathingCount;
        
        // Calculate monthly anxiety averages
        if (currentMonthMoods.length > 0) {
            const monthlyAvg = (currentMonthMoods.reduce((sum, mood) => {
                const anxietyValue = mood.anxietyLevel || mood.anxiety;
                return sum + (anxietyValue || 0);
            }, 0) / currentMonthMoods.length).toFixed(1);
            document.getElementById('monthly-avg-anxiety').textContent = `${monthlyAvg}/10`;
            
            // Calculate last month average for comparison
            const lastMonthMoods = moodHistory.filter(mood => {
                const moodDate = new Date(mood.timestamp);
                const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
                const lastYear = currentMonth === 0 ? currentYear - 1 : currentYear;
                return moodDate.getMonth() === lastMonth && moodDate.getFullYear() === lastYear;
            });
            
            if (lastMonthMoods.length > 0) {
                const lastMonthAvg = (lastMonthMoods.reduce((sum, mood) => {
                    const anxietyValue = mood.anxietyLevel || mood.anxiety;
                    return sum + (anxietyValue || 0);
                }, 0) / lastMonthMoods.length).toFixed(1);
                document.getElementById('last-month-avg-anxiety').textContent = `${lastMonthAvg}/10`;
                
                const change = (parseFloat(monthlyAvg) - parseFloat(lastMonthAvg)).toFixed(1);
                const changeElement = document.getElementById('anxiety-change');
                if (change > 0) {
                    changeElement.textContent = `+${change} (meningkat)`;
                    changeElement.className = 'font-bold text-red-600';
                } else if (change < 0) {
                    changeElement.textContent = `${change} (menurun)`;
                    changeElement.className = 'font-bold text-green-600';
                } else {
                    changeElement.textContent = '0 (stabil)';
                    changeElement.className = 'font-bold text-gray-600';
                }
            } else {
                document.getElementById('last-month-avg-anxiety').textContent = '-';
                document.getElementById('anxiety-change').textContent = '-';
            }
        } else {
            document.getElementById('monthly-avg-anxiety').textContent = '-';
            document.getElementById('last-month-avg-anxiety').textContent = '-';
            document.getElementById('anxiety-change').textContent = '-';
        }
        
        // Calculate tracking streak
        const streak = this.calculateTrackingStreak(moodHistory);
        document.getElementById('tracking-streak').textContent = `${streak} hari`;
        
        // Find best and worst days
        if (moodHistory.length > 0) {
            const bestMood = moodHistory.reduce((best, current) => {
                const currentAnxiety = current.anxietyLevel || current.anxiety || 10;
                const bestAnxiety = best.anxietyLevel || best.anxiety || 10;
                return currentAnxiety < bestAnxiety ? current : best;
            });
            const worstMood = moodHistory.reduce((worst, current) => {
                const currentAnxiety = current.anxietyLevel || current.anxiety || 0;
                const worstAnxiety = worst.anxietyLevel || worst.anxiety || 0;
                return currentAnxiety > worstAnxiety ? current : worst;
            });
            
            const bestDay = new Date(bestMood.timestamp).toLocaleDateString('id-ID', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });
            const worstDay = new Date(worstMood.timestamp).toLocaleDateString('id-ID', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });
            
            document.getElementById('best-day').textContent = bestDay;
            document.getElementById('worst-day').textContent = worstDay;
        } else {
            document.getElementById('best-day').textContent = '-';
            document.getElementById('worst-day').textContent = '-';
        }
    }

    calculateTrackingStreak(moodHistory) {
        if (moodHistory.length === 0) return 0;
        
        // Sort by date
        const sortedMoods = moodHistory.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Check consecutive days with mood entries
        for (let i = sortedMoods.length - 1; i >= 0; i--) {
            const moodDate = new Date(sortedMoods[i].timestamp);
            moodDate.setHours(0, 0, 0, 0);
            
            const expectedDate = new Date(today);
            expectedDate.setDate(today.getDate() - (sortedMoods.length - 1 - i));
            
            if (moodDate.getTime() === expectedDate.getTime()) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    updateAnxietyChart() {
        const moodHistory = this.loadMoodHistory();
        const last7Days = [];
        
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayMood = moodHistory.find(mood => 
                mood.timestamp.startsWith(dateStr)
            );
            
            last7Days.push({
                date: date,
                anxiety: dayMood ? dayMood.anxiety : null,
                mood: dayMood ? dayMood.mood : null
            });
        }

        // Update day labels
        last7Days.forEach((day, index) => {
            const dayLabel = day.date.toLocaleDateString('id-ID', { weekday: 'short' });
            document.getElementById(`day-${index + 1}`).textContent = dayLabel;
        });

        // Generate chart bars
        const chartContainer = document.getElementById('anxiety-chart');
        chartContainer.innerHTML = '';
        
        let totalAnxiety = 0;
        let validDays = 0;

        last7Days.forEach((day, index) => {
            const bar = document.createElement('div');
            const height = day.anxiety ? (day.anxiety / 10 * 100) : 10;
            const colorClass = this.getAnxietyColorClass(day.anxiety);
            
            bar.className = `${colorClass} rounded flex-1 transition-all duration-500`;
            bar.style.height = `${height}%`;
            bar.title = day.anxiety ? `Anxiety: ${day.anxiety}/10` : 'No data';
            
            chartContainer.appendChild(bar);
            
            if (day.anxiety) {
                totalAnxiety += day.anxiety;
                validDays++;
            }
        });

        // Update weekly average
        if (validDays > 0) {
            const weeklyAvg = (totalAnxiety / validDays).toFixed(1);
            document.getElementById('weekly-anxiety').textContent = `Rata-rata: ${weeklyAvg}/10`;
        } else {
            document.getElementById('weekly-anxiety').textContent = 'Belum ada data';
        }
    }

    updateMoodTrends() {
        const moodHistory = this.loadMoodHistory();
        
        if (moodHistory.length === 0) {
            document.getElementById('current-mood').textContent = '😐';
            document.getElementById('current-mood-text').textContent = 'Belum ada data';
            document.getElementById('current-anxiety-level').textContent = '-';
            document.getElementById('trend-text').textContent = 'Belum ada data';
            return;
        }

        const latestMood = moodHistory[moodHistory.length - 1];
        const moodEmojis = {
            'sangat bahagia': '😄',
            'bahagia': '😊',
            'netral': '😐',
            'sedih': '😔',
            'sangat sedih': '😢'
        };

        // Update current mood
        document.getElementById('current-mood').textContent = moodEmojis[latestMood.mood] || '😐';
        document.getElementById('current-mood-text').textContent = latestMood.mood;
        
        // Update anxiety level
        const anxietyLevel = latestMood.anxiety || 0;
        document.getElementById('current-anxiety-level').textContent = `${anxietyLevel}/10`;
        document.getElementById('current-anxiety-bar').style.width = `${(anxietyLevel / 10) * 100}%`;

        // Calculate trend
        if (moodHistory.length >= 2) {
            const previousMood = moodHistory[moodHistory.length - 2];
            const currentAnxiety = latestMood.anxiety || 0;
            const previousAnxiety = previousMood.anxiety || 0;
            
            const trendElement = document.getElementById('trend-icon');
            const trendText = document.getElementById('trend-text');
            
            if (currentAnxiety < previousAnxiety) {
                trendElement.textContent = '📈';
                trendText.textContent = 'Membaik';
            } else if (currentAnxiety > previousAnxiety) {
                trendElement.textContent = '📉';
                trendText.textContent = 'Memburuk';
            } else {
                trendElement.textContent = '➡️';
                trendText.textContent = 'Stabil';
            }
        }
    }

    updateCopingEffectiveness() {
        // Simplified - not needed for basic analytics
        return;
    }

    updateStrategyEffectiveness(strategy, data) {
        // Simplified - not needed for basic analytics
        return;
    }

    updateInsightsAndRecommendations() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        const breathingCount = localStorage.getItem('emergencyBreathingCount') || 0;

        // Update data analysis
        const dataAnalysisList = document.getElementById('data-analysis-list');
        if (moodHistory.length > 0 || journals.length > 0 || breathingCount > 0) {
            const analysis = [];
            if (moodHistory.length > 0) {
                const avgAnxiety = (moodHistory.reduce((sum, mood) => sum + (mood.anxiety || 0), 0) / moodHistory.length).toFixed(1);
                analysis.push(`• Rata-rata anxiety: ${avgAnxiety}/10`);
                analysis.push(`• Total mood entries: ${moodHistory.length}`);
                
                // Find most common mood
                const moodCounts = {};
                moodHistory.forEach(mood => {
                    moodCounts[mood.mood] = (moodCounts[mood.mood] || 0) + 1;
                });
                const mostCommonMood = Object.keys(moodCounts).reduce((a, b) => 
                    moodCounts[a] > moodCounts[b] ? a : b
                );
                analysis.push(`• Mood paling sering: ${mostCommonMood}`);
            }
            if (journals.length > 0) {
                analysis.push(`• Total jurnal entries: ${journals.length}`);
            }
            if (breathingCount > 0) {
                analysis.push(`• Emergency breathing usage: ${breathingCount}x`);
            }
            dataAnalysisList.innerHTML = analysis.map(item => `<li>${item}</li>`).join('');
        } else {
            dataAnalysisList.innerHTML = '<li class="text-gray-400">Belum ada data</li>';
        }

        // Update recommendations
        const recommendationsList = document.getElementById('recommendations-list');
        const recommendations = [];
        
        if (moodHistory.length === 0) {
            recommendations.push('• Mulai tracking mood dan anxiety untuk melihat pola');
        }
        if (journals.length === 0) {
            recommendations.push('• Tulis jurnal untuk refleksi dan analisis');
        }
        if (breathingCount === 0) {
            recommendations.push('• Coba emergency breathing saat anxiety tinggi');
        }
        if (moodHistory.length > 0) {
            const avgAnxiety = moodHistory.reduce((sum, mood) => sum + (mood.anxiety || 0), 0) / moodHistory.length;
            if (avgAnxiety > 7) {
                recommendations.push('• Anxiety level tinggi, pertimbangkan konsultasi profesional');
            } else if (avgAnxiety < 4) {
                recommendations.push('• Anxiety level rendah, pertahankan strategi yang berhasil');
            }
        }
        
        if (moodHistory.length >= 7) {
            const recentMoods = moodHistory.slice(-7);
            const improving = recentMoods.every((mood, i) => 
                i === 0 || (mood.anxiety || 0) <= (recentMoods[i-1].anxiety || 0)
            );
            
            if (improving) {
                recommendations.push('• Trend positif! Teruskan strategi yang sudah berhasil');
            } else {
                recommendations.push('• Pertimbangkan untuk mencoba strategi coping yang berbeda');
            }
        }
        
        if (recommendations.length === 0) {
            recommendations.push('• Teruskan tracking mood dan anxiety secara konsisten');
        }
        
        recommendationsList.innerHTML = recommendations.map(rec => `<li>${rec}</li>`).join('');

        // Update progress notes
        const progressNotes = document.getElementById('progress-notes');
        if (moodHistory.length > 0 || journals.length > 0) {
            const totalEntries = moodHistory.length + journals.length;
            const consistency = totalEntries >= 10 ? 'Sangat baik' : totalEntries >= 5 ? 'Baik' : 'Perlu ditingkatkan';
            
            progressNotes.innerHTML = `
                <p class="text-gray-600">Total entries: ${totalEntries}</p>
                <p class="text-gray-600">Konsistensi tracking: ${consistency}</p>
                <p class="text-gray-600">Data tersimpan dengan aman dan dapat di-export untuk analisis lebih lanjut.</p>
            `;
        } else {
            progressNotes.innerHTML = '<p class="text-gray-400">Data akan muncul setelah Anda mulai menggunakan fitur mood tracker dan jurnal secara konsisten</p>';
        }
    }

    updatePersonalRecommendations(moodHistory, triggers, journals) {
        // Simplified - not needed for basic analytics
        return;
    }

    getAnxietyColorClass(anxietyLevel) {
        if (!anxietyLevel) return 'bg-gray-200';
        if (anxietyLevel <= 3) return 'bg-green-200';
        if (anxietyLevel <= 6) return 'bg-yellow-200';
        if (anxietyLevel <= 8) return 'bg-orange-200';
        return 'bg-red-200';
    }

    exportAnalyticsData() {
        const moodHistory = this.loadMoodHistory();
        const journals = this.loadJournals();
        
        // Create Excel-like data structure
        const excelData = {
            'Mood & Anxiety Data': [
                ['Tanggal', 'Mood', 'Anxiety Level', 'Catatan', 'Gejala', 'Strategi Coping'],
                ...moodHistory.map(mood => [
                    new Date(mood.timestamp).toLocaleDateString('id-ID'),
                    mood.mood || '-',
                    mood.anxiety || '-',
                    mood.note || '-',
                    (mood.symptoms || []).join(', ') || '-',
                    (mood.copingStrategies || []).join(', ') || '-'
                ])
            ],
            'Journal Data': [
                ['Tanggal', 'Isi Jurnal', 'Waktu Terburuk', 'Durasi Serangan'],
                ...journals.map(journal => [
                    new Date(journal.timestamp).toLocaleDateString('id-ID'),
                    journal.text || '-',
                    journal.worstTime || '-',
                    journal.attackDuration || '-'
                ])
            ],
            'Emergency Breathing Usage': [
                ['Tanggal Export', 'Total Penggunaan Emergency Breathing'],
                [new Date().toLocaleDateString('id-ID'), localStorage.getItem('emergencyBreathingCount') || 0]
            ],
            'Summary Statistics': [
                ['Metrik', 'Nilai'],
                ['Total Mood Entries', moodHistory.length],
                ['Total Journal Entries', journals.length],
                ['Emergency Breathing Usage', localStorage.getItem('emergencyBreathingCount') || 0],
                ['Rata-rata Anxiety', moodHistory.length > 0 ? 
                    (moodHistory.reduce((sum, mood) => sum + (mood.anxiety || 0), 0) / moodHistory.length).toFixed(1) : 0]
            ]
        };
        
        // Convert to CSV format (Excel can open CSV files)
        let csvContent = '';
        
        Object.entries(excelData).forEach(([sheetName, data]) => {
            csvContent += `\n=== ${sheetName} ===\n`;
            data.forEach(row => {
                csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
            });
        });
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `mindcalm-data-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification('Data berhasil di-export ke Excel!', 'success');
    }

    shareProgress() {
        const moodHistory = this.loadMoodHistory();
        if (moodHistory.length === 0) {
            this.showNotification('Belum ada data untuk di-share', 'warning');
            return;
        }
        
        const latestMood = moodHistory[moodHistory.length - 1];
        const avgAnxiety = moodHistory.reduce((sum, mood) => sum + (mood.anxiety || 0), 0) / moodHistory.length;
        
        const shareText = `📊 Progress MindCalm:\n` +
            `Mood terakhir: ${latestMood.mood}\n` +
            `Anxiety level: ${latestMood.anxiety}/10\n` +
            `Rata-rata anxiety: ${avgAnxiety.toFixed(1)}/10\n` +
            `Total entries: ${moodHistory.length}\n` +
            `#MindCalm #AnxietyAwareness`;
        
        if (navigator.share) {
            navigator.share({
                title: 'MindCalm Progress',
                text: shareText,
                url: window.location.href
            }).catch(err => {
                this.copyToClipboard(shareText);
            });
        } else {
            this.copyToClipboard(shareText);
        }
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Progress berhasil di-copy ke clipboard!', 'success');
        }).catch(() => {
            this.showNotification('Gagal copy ke clipboard', 'error');
        });
    }

    generateRandomData() {
        console.log('=== GENERATING RANDOM DATA ===');
        
        // Hapus data lama
        localStorage.removeItem('moodHistory');
        localStorage.removeItem('journals');
        localStorage.removeItem('emergencyBreathingCount');
        
        // Mood dan anxiety dengan format yang benar
        const moods = [
            { mood: 'sangat bahagia', emoji: '😄', anxietyLevel: 1 },
            { mood: 'bahagia', emoji: '🙂', anxietyLevel: 2 },
            { mood: 'netral', emoji: '😐', anxietyLevel: 5 },
            { mood: 'sedih', emoji: '😔', anxietyLevel: 7 },
            { mood: 'sangat sedih', emoji: '😢', anxietyLevel: 9 }
        ];
        const moodHistory = [];
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const randomMood = moods[Math.floor(Math.random() * moods.length)];
            const anxiety = Math.floor(Math.random() * 10) + 1;
            
            moodHistory.push({
                mood: randomMood.mood,
                emoji: randomMood.emoji,
                anxietyLevel: anxiety,
                anxiety: anxiety, // Tambahkan field anxiety untuk kompatibilitas
                note: '',
                timestamp: date.toISOString(),
                date: date.toLocaleDateString('id-ID'),
                time: date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                symptoms: [],
                copingStrategies: []
            });
        }
        
        console.log('Generated Mood History:', moodHistory.length, 'entries');
        console.log('Sample entries:', moodHistory.slice(0, 3));
        
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
        console.log('Saved to localStorage. Checking...');
        console.log('Retrieved from localStorage:', localStorage.getItem('moodHistory'));
        
        // Jurnal (acak 15 hari)
        const journals = [];
        for (let i = 0; i < 15; i++) {
            const offset = Math.floor(Math.random() * 30);
            const date = new Date();
            date.setDate(date.getDate() - offset);
            journals.push({
                text: 'Jurnal acak ' + (i + 1),
                worstTime: '',
                attackDuration: '',
                timestamp: date.toISOString()
            });
        }
        localStorage.setItem('journals', JSON.stringify(journals));
        
        // Emergency breathing (acak 5-30)
        const breathingCount = Math.floor(Math.random() * 26) + 5;
        localStorage.setItem('emergencyBreathingCount', breathingCount);
        
        console.log('Generated Journals:', journals.length, 'entries');
        console.log('Generated Breathing Count:', breathingCount);
        console.log('All localStorage keys:', Object.keys(localStorage));
        
        this.showNotification('Data acak berhasil dibuat!', 'success');
        
        // Update semua tampilan
        console.log('Calling updateDashboard...');
        this.updateDashboard();
        console.log('Calling loadProgressAnalytics...');
        this.loadProgressAnalytics();
        
        // Force refresh untuk memastikan data tampil
        setTimeout(() => {
            console.log('=== FORCING REFRESH ===');
            console.log('Current moodHistory from localStorage:', this.loadMoodHistory());
            this.updateAnalyticsSummary();
            this.updateDashboardStats();
        }, 100);
    }

    setupMusicPlayer() {
        this.audioPlayer = new Audio();
        this.currentTrack = null;
        this.isPlaying = false;
        this.playlist = [
            {
                id: 'rain',
                title: 'Hujan Rintik-rintik',
                duration: '01:25',
                url: 'hujan.mp3' // Placeholder URL
            },
            {
                id: 'ocean',
                title: 'Ombak Laut',
                duration: '01:10',
                url: 'ombak.mp3' // Placeholder URL
            },
            // {
            //     id: 'forest',
            //     title: 'Suara Hutan',
            //     duration: '12:00',
            //     url: 'https://www.soundjay.com/misc/sounds/forest-ambience.mp3' // Placeholder URL
            // },
            {
                id: 'meditation1',
                title: 'Meditasi Pagi',
                duration: '02:10',
                url: 'meditasi.mp3' // Placeholder URL
            },
            {
                id: 'meditation2',
                title: 'Relaksasi Dalam',
                duration: '02:14',
                url: 'relaksasi.mp3' // Placeholder URL
            },
            // {
            //     id: 'meditation3',
            //     title: 'Zen Garden',
            //     duration: '18:00',
            //     url: 'confident.mp3' // Placeholder URL
            // },
            {
                id: 'bonus1',
                title: 'bonus1',
                duration: '03:29',
                url: 'bonus1.mp3' // Ganti dengan path file Anda
            },
            {
                id: 'bonus2',
                title: 'bonus2',
                duration: '04:09',
                url: 'bonus2.mp3' // Ganti dengan path file Anda
            }
        ];
        
        this.setupMusicControls();
        this.setupTrackButtons();
        this.setupCustomMusic();
    }

    setupMusicControls() {
        const playPauseBtn = document.getElementById('play-pause');
        const prevBtn = document.getElementById('prev-track');
        const nextBtn = document.getElementById('next-track');
        const volumeControl = document.getElementById('volume-control');
        const progressBar = document.getElementById('progress-bar');
        
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousTrack());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextTrack());
        }
        
        if (volumeControl) {
            volumeControl.addEventListener('input', (e) => {
                this.audioPlayer.volume = e.target.value / 100;
            });
        }
        
        // Update progress bar
        this.audioPlayer.addEventListener('timeupdate', () => {
            if (this.audioPlayer.duration) {
                const progress = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
                if (progressBar) {
                    progressBar.style.width = progress + '%';
                }
                
                // Update duration display
                const currentTime = this.formatTime(this.audioPlayer.currentTime);
                const totalTime = this.formatTime(this.audioPlayer.duration);
                const durationElement = document.getElementById('current-duration');
                if (durationElement) {
                    durationElement.textContent = `${currentTime} / ${totalTime}`;
                }
            }
        });
        
        // Handle track end
        this.audioPlayer.addEventListener('ended', () => {
            this.nextTrack();
        });
    }

    setupTrackButtons() {
        const trackButtons = document.querySelectorAll('.play-btn');
        trackButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const trackElement = button.closest('.music-track');
                const trackId = trackElement.dataset.track;
                const trackTitle = trackElement.dataset.title;
                const trackDuration = trackElement.dataset.duration;
                
                this.playTrack(trackId, trackTitle, trackDuration);
            });
        });
    }

    setupCustomMusic() {
        const customMusicInput = document.getElementById('custom-music');
        if (customMusicInput) {
            customMusicInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.loadCustomMusic(file);
                }
            });
        }
    }

    playTrack(trackId, title, duration) {
        const track = this.playlist.find(t => t.id === trackId);
        if (!track) {
            this.showNotification('Track tidak ditemukan', 'warning');
            return;
        }
        
        this.currentTrack = track;
        this.audioPlayer.src = track.url;
        this.audioPlayer.load();
        
        // Update UI
        const currentTrackElement = document.getElementById('current-track');
        if (currentTrackElement) {
            currentTrackElement.textContent = title;
        }
        
        const durationElement = document.getElementById('current-duration');
        if (durationElement) {
            durationElement.textContent = `00:00 / ${duration}`;
        }
        
        // Update play button
        this.updatePlayButton();
        
        // Play the track
        this.audioPlayer.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
            this.showNotification(`Memutar: ${title}`, 'success');
        }).catch(error => {
            console.error('Error playing track:', error);
            this.showNotification('Gagal memutar musik. Coba track lain.', 'warning');
        });
    }

    togglePlayPause() {
        if (!this.currentTrack) {
            this.showNotification('Pilih musik terlebih dahulu', 'warning');
            return;
        }
        
        if (this.isPlaying) {
            this.audioPlayer.pause();
            this.isPlaying = false;
        } else {
            this.audioPlayer.play();
            this.isPlaying = true;
        }
        
        this.updatePlayButton();
    }

    updatePlayButton() {
        const playPauseBtn = document.getElementById('play-pause');
        if (playPauseBtn) {
            const icon = playPauseBtn.querySelector('i');
            if (this.isPlaying) {
                icon.className = 'fas fa-pause text-white text-xl';
            } else {
                icon.className = 'fas fa-play text-white text-xl';
            }
        }
    }

    previousTrack() {
        if (!this.currentTrack) return;
        
        const currentIndex = this.playlist.findIndex(t => t.id === this.currentTrack.id);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : this.playlist.length - 1;
        const prevTrack = this.playlist[prevIndex];
        
        this.playTrack(prevTrack.id, prevTrack.title, prevTrack.duration);
    }

    nextTrack() {
        if (!this.currentTrack) return;
        
        const currentIndex = this.playlist.findIndex(t => t.id === this.currentTrack.id);
        const nextIndex = currentIndex < this.playlist.length - 1 ? currentIndex + 1 : 0;
        const nextTrack = this.playlist[nextIndex];
        
        this.playTrack(nextTrack.id, nextTrack.title, nextTrack.duration);
    }

    loadCustomMusic(file) {
        const url = URL.createObjectURL(file);
        this.audioPlayer.src = url;
        this.audioPlayer.load();
        
        // Update UI
        const currentTrackElement = document.getElementById('current-track');
        if (currentTrackElement) {
            currentTrackElement.textContent = file.name;
        }
        
        const durationElement = document.getElementById('current-duration');
        if (durationElement) {
            durationElement.textContent = '00:00 / --:--';
        }
        
        this.currentTrack = {
            id: 'custom',
            title: file.name,
            duration: '--:--',
            url: url
        };
        
        this.audioPlayer.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
            this.showNotification(`Memutar: ${file.name}`, 'success');
        }).catch(error => {
            console.error('Error playing custom music:', error);
            this.showNotification('Gagal memutar file musik', 'warning');
        });
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '00:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.mindCalm = new MindCalm();
});

// Global functions for HTML onclick handlers
function saveMood() {
    window.mindCalm?.saveMood();
}

function saveJournal() {
    window.mindCalm?.saveJournal();
}

function clearJournal() {
    window.mindCalm?.clearJournal();
}

function refreshQuote() {
    window.mindCalm?.refreshQuote();
}

function clearAllData() {
    window.mindCalm?.clearAllData();
}

function saveTrigger() {
    window.mindCalm?.saveTrigger();
}

function editTrigger(id) {
    // Implementation for editing triggers
    window.mindCalm?.showNotification('Fitur edit trigger akan segera hadir', 'info');
}

function deleteTrigger(id) {
    if (confirm('Yakin ingin menghapus trigger ini?')) {
        const triggers = window.mindCalm?.loadTriggers() || [];
        const filteredTriggers = triggers.filter(t => t.id !== id);
        localStorage.setItem('anxietyTriggers', JSON.stringify(filteredTriggers));
        window.mindCalm?.showTriggers();
        window.mindCalm?.showNotification('Trigger berhasil dihapus', 'success');
    }
}

function analyzePatterns() {
    window.mindCalm?.analyzePatterns();
}

function startEmergencyBreathing() {
    window.mindCalm?.startEmergencyBreathing();
}

function startGrounding() {
    window.mindCalm?.startGroundingExercise();
}

// Event listeners for modal edit mood
if (typeof window !== 'undefined') {
  setTimeout(() => {
    document.getElementById('close-edit-mood')?.addEventListener('click', () => window.mindCalm.closeEditMoodModal());
    document.getElementById('cancel-edit-mood')?.addEventListener('click', () => window.mindCalm.closeEditMoodModal());
    document.getElementById('edit-mood-form')?.addEventListener('submit', function(e) {
      e.preventDefault();
      window.mindCalm.saveEditMood();
    });
  }, 500);
}