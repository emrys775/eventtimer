document.addEventListener('DOMContentLoaded', () => {
    // Check if running in Electron
    const isElectron = window.navigator.userAgent.indexOf('Electron') !== -1;
    let isFullscreen = false;
    let currentText = 'Click to edit text';
    
    // DOM Elements
    const minutesDisplay = document.getElementById('minutes');
    const secondsDisplay = document.getElementById('seconds');
    const setMinutesInput = document.getElementById('set-minutes');
    const setSecondsInput = document.getElementById('set-seconds');
    const alertOverlay = document.getElementById('alert-overlay');
    const instructionsElement = document.getElementById('instructions');
    const textDisplay = document.getElementById('text-display');
    const timerDisplay = document.getElementById('timer-display');
    const minutesInput = document.getElementById('minutes-input');
    const secondsInput = document.getElementById('seconds-input');

    // Timer variables
    let timerInterval;
    let totalSeconds = 0;
    let isRunning = false;
    let isBlinking = false;
    let minutes = 0;

    // Initialize displays
    updateTimerDisplay(0);
    updateTextDisplay();
    updateControlButtons();
    if (setMinutesInput) {
        setMinutesInput.value = minutes;
        setSecondsInput.value = 0;
    }

    // Event listeners for keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Text display functionality
    if (textDisplay) {
        textDisplay.addEventListener('click', enableTextEditing);
    }
    
    // Timer control handlers
     const setTimerBtn = document.getElementById('set-timer-btn');
     const startBtn = document.getElementById('start-btn');
     const pauseBtn = document.getElementById('pause-btn');
     const resetBtn = document.getElementById('reset-btn');
     const fullscreenBtn = document.getElementById('fullscreen-btn');
     const textFullscreenBtn = document.getElementById('text-fullscreen-btn');
     const timerFullscreenBtn = document.getElementById('timer-fullscreen-btn');
     
     if (setTimerBtn) setTimerBtn.addEventListener('click', setTimer);
     if (startBtn) startBtn.addEventListener('click', startTimer);
     if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
     if (resetBtn) resetBtn.addEventListener('click', resetTimer);
     if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
     if (textFullscreenBtn) textFullscreenBtn.addEventListener('click', toggleTextFullscreen);
     if (timerFullscreenBtn) timerFullscreenBtn.addEventListener('click', toggleTimerFullscreen);
    
    // Preset timer handlers
    const preset5 = document.getElementById('preset-5');
    const preset10 = document.getElementById('preset-10');
    const preset15 = document.getElementById('preset-15');
    const preset30 = document.getElementById('preset-30');
    
    if (preset5) preset5.addEventListener('click', () => setPresetTimer(5));
    if (preset10) preset10.addEventListener('click', () => setPresetTimer(10));
    if (preset15) preset15.addEventListener('click', () => setPresetTimer(15));
    if (preset30) preset30.addEventListener('click', () => setPresetTimer(30));
    
    // Alert close handler
    if (alertOverlay) {
        alertOverlay.addEventListener('click', stopBlinking);
    }
    
    // Add F11 fullscreen toggle if running in Electron
    if (isElectron && typeof window.require === 'function') {
        // Use IPC for Electron communication instead of remote module
        const electron = window.require('electron');
        const ipcRenderer = electron.ipcRenderer;
        
        document.addEventListener('keydown', (event) => {
            if (event.code === 'F11') {
                isFullscreen = !isFullscreen;
                ipcRenderer.send('toggle-fullscreen', isFullscreen);
            }
        });
    }

    // Hide instructions after 5 seconds
    if (instructionsElement) {
        setTimeout(() => {
            instructionsElement.style.opacity = '0';
            setTimeout(() => {
                instructionsElement.style.display = 'none';
            }, 1000);
        }, 5000);
    }

    // Text Display Functions
    function updateTextDisplay() {
        if (textDisplay) {
            textDisplay.textContent = currentText || 'Click to edit text';
        }
    }

    function enableTextEditing() {
        if (!textDisplay) return;
        
        const currentValue = textDisplay.textContent === 'Click to edit text' ? '' : textDisplay.textContent;
        
        textDisplay.classList.add('editing');
        textDisplay.innerHTML = `<input type="text" id="text-input" value="${currentValue}" style="background: transparent; border: none; color: inherit; font-size: inherit; font-weight: inherit; text-align: center; width: 100%; outline: none;">`;
        
        const input = document.getElementById('text-input');
        input.focus();
        input.select();
        
        input.addEventListener('blur', saveText);
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                saveText();
            }
            e.stopPropagation();
        });
    }

    function saveText() {
        const input = document.getElementById('text-input');
        
        if (input && textDisplay) {
            currentText = input.value.trim() || 'Click to edit text';
            textDisplay.classList.remove('editing');
            updateTextDisplay();
        }
    }

    // Timer Functions
    function setTimer() {
        if (minutesInput && secondsInput && !isRunning) {
            const mins = parseInt(minutesInput.value) || 0;
            const secs = parseInt(secondsInput.value) || 0;
            totalSeconds = (mins * 60) + secs;
            updateTimerDisplay(totalSeconds);
        }
    }

    function setPresetTimer(minutes) {
        if (!isRunning) {
            totalSeconds = minutes * 60;
            updateTimerDisplay(totalSeconds);
            if (minutesInput) minutesInput.value = minutes;
            if (secondsInput) secondsInput.value = 0;
        }
    }

    function updateControlButtons() {
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        
        if (startBtn && pauseBtn) {
            if (isRunning) {
                startBtn.style.display = 'none';
                pauseBtn.style.display = 'inline-block';
            } else {
                startBtn.style.display = 'inline-block';
                pauseBtn.style.display = 'none';
            }
        }
    }

    // Functions
    function startTimer() {
        if (isRunning) return;

        // Get values from inputs - try both old and new input elements
        let mins, seconds;
        if (setMinutesInput && setSecondsInput) {
            mins = parseInt(setMinutesInput.value) || 0;
            seconds = parseInt(setSecondsInput.value) || 0;
        } else if (minutesInput && secondsInput) {
            mins = parseInt(minutesInput.value) || 0;
            seconds = parseInt(secondsInput.value) || 0;
        } else if (totalSeconds <= 0) {
            // Use current totalSeconds if no inputs available
            mins = 0;
            seconds = 0;
        }
        
        // Calculate total seconds if we got input values
        if (mins !== undefined && seconds !== undefined) {
            totalSeconds = mins * 60 + seconds;
        }
        
        // Don't start if timer is at 0
        if (totalSeconds <= 0) {
            // Flash the timer display briefly to indicate error
            if (minutesDisplay && secondsDisplay) {
                minutesDisplay.style.color = 'red';
                secondsDisplay.style.color = 'red';
                setTimeout(() => {
                    minutesDisplay.style.color = 'white';
                    secondsDisplay.style.color = 'white';
                }, 500);
            }
            return;
        }

        // Update display immediately
        updateTimerDisplay(totalSeconds);
        
        // Start the interval
        isRunning = true;
        updateControlButtons();
        
        timerInterval = setInterval(() => {
            totalSeconds--;
            
            if (totalSeconds <= 0) {
                // Timer reached zero
                totalSeconds = 0;
                clearInterval(timerInterval);
                isRunning = false;
                updateControlButtons();
                
                // Show TIME'S UP alert
                startBlinking();
            }
            
            updateTimerDisplay(totalSeconds);
        }, 1000);
    }

    function pauseTimer() {
        if (!isRunning) return;
        
        clearInterval(timerInterval);
        isRunning = false;
        updateControlButtons();
    }

    function resetTimer() {
        // Stop the timer if it's running
        if (isRunning) {
            clearInterval(timerInterval);
            isRunning = false;
        }
        
        // Stop blinking if active
        if (isBlinking) {
            stopBlinking();
        }
        
        // Reset inputs and display
        minutes = 0;
        if (setMinutesInput && setSecondsInput) {
            setMinutesInput.value = minutes;
            setSecondsInput.value = 0;
        }
        if (minutesInput && secondsInput) {
            minutesInput.value = 0;
            secondsInput.value = 0;
        }
        totalSeconds = 0;
        updateTimerDisplay(totalSeconds);
        updateControlButtons();
    }

    function updateTimerDisplay(totalSecs) {
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        
        // Update old-style display if it exists
        if (minutesDisplay && secondsDisplay) {
            minutesDisplay.textContent = mins.toString().padStart(2, '0');
            secondsDisplay.textContent = secs.toString().padStart(2, '0');
        }
        
        // Update new-style display if it exists
        if (timerDisplay) {
            timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    function startBlinking() {
        isBlinking = true;
        if (alertOverlay) {
            alertOverlay.classList.remove('hidden');
            // Show TIME'S UP message
            alertOverlay.textContent = "TIME'S UP";
        }
    }

    function stopBlinking() {
        isBlinking = false;
        if (alertOverlay) {
            alertOverlay.classList.add('hidden');
            alertOverlay.textContent = '';
        }
    }

    // Fullscreen Functions
     function toggleFullscreen() {
         // Exit any existing fullscreen modes
         document.body.classList.remove('text-fullscreen', 'timer-fullscreen');
         
         isFullscreen = !isFullscreen;
         document.body.classList.toggle('fullscreen', isFullscreen);
         
         const fullscreenBtn = document.getElementById('fullscreen-btn');
         if (fullscreenBtn) {
             fullscreenBtn.textContent = isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen';
         }
         
         updateFullscreenButtons();
         
         // Try browser fullscreen API
         if (isFullscreen) {
             if (document.documentElement.requestFullscreen) {
                 document.documentElement.requestFullscreen();
             } else if (document.documentElement.webkitRequestFullscreen) {
                 document.documentElement.webkitRequestFullscreen();
             } else if (document.documentElement.msRequestFullscreen) {
                 document.documentElement.msRequestFullscreen();
             }
         } else {
             if (document.exitFullscreen) {
                 document.exitFullscreen();
             } else if (document.webkitExitFullscreen) {
                 document.webkitExitFullscreen();
             } else if (document.msExitFullscreen) {
                 document.msExitFullscreen();
             }
         }
         
         // Electron fullscreen
         if (isElectron && typeof window.require === 'function') {
             const { ipcRenderer } = window.require('electron');
             ipcRenderer.send('toggle-fullscreen');
         }
     }
     
     function toggleTextFullscreen() {
         // Exit other fullscreen modes
         document.body.classList.remove('fullscreen', 'timer-fullscreen');
         isFullscreen = false;
         
         const isTextFullscreen = document.body.classList.contains('text-fullscreen');
         document.body.classList.toggle('text-fullscreen', !isTextFullscreen);
         
         updateFullscreenButtons();
         
         // Try browser fullscreen API
         if (!isTextFullscreen) {
             if (document.documentElement.requestFullscreen) {
                 document.documentElement.requestFullscreen();
             } else if (document.documentElement.webkitRequestFullscreen) {
                 document.documentElement.webkitRequestFullscreen();
             } else if (document.documentElement.msRequestFullscreen) {
                 document.documentElement.msRequestFullscreen();
             }
         } else {
             if (document.exitFullscreen) {
                 document.exitFullscreen();
             } else if (document.webkitExitFullscreen) {
                 document.webkitExitFullscreen();
             } else if (document.msExitFullscreen) {
                 document.msExitFullscreen();
             }
         }
     }
     
     function toggleTimerFullscreen() {
         // Exit other fullscreen modes
         document.body.classList.remove('fullscreen', 'text-fullscreen');
         isFullscreen = false;
         
         const isTimerFullscreen = document.body.classList.contains('timer-fullscreen');
         document.body.classList.toggle('timer-fullscreen', !isTimerFullscreen);
         
         updateFullscreenButtons();
         
         // Try browser fullscreen API
         if (!isTimerFullscreen) {
             if (document.documentElement.requestFullscreen) {
                 document.documentElement.requestFullscreen();
             } else if (document.documentElement.webkitRequestFullscreen) {
                 document.documentElement.webkitRequestFullscreen();
             } else if (document.documentElement.msRequestFullscreen) {
                 document.documentElement.msRequestFullscreen();
             }
         } else {
             if (document.exitFullscreen) {
                 document.exitFullscreen();
             } else if (document.webkitExitFullscreen) {
                 document.webkitExitFullscreen();
             } else if (document.msExitFullscreen) {
                 document.msExitFullscreen();
             }
         }
     }
     
     function updateFullscreenButtons() {
         const fullscreenBtn = document.getElementById('fullscreen-btn');
         const textFullscreenBtn = document.getElementById('text-fullscreen-btn');
         const timerFullscreenBtn = document.getElementById('timer-fullscreen-btn');
         
         const isTextFullscreen = document.body.classList.contains('text-fullscreen');
         const isTimerFullscreen = document.body.classList.contains('timer-fullscreen');
         
         if (fullscreenBtn) {
             fullscreenBtn.textContent = isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen';
         }
         if (textFullscreenBtn) {
             textFullscreenBtn.textContent = isTextFullscreen ? 'Exit Text Fullscreen' : 'Text Fullscreen';
         }
         if (timerFullscreenBtn) {
             timerFullscreenBtn.textContent = isTimerFullscreen ? 'Exit Timer Fullscreen' : 'Timer Fullscreen';
         }
     }

    function handleKeyPress(event) {
        // Don't interfere with text input
        if (document.getElementById('text-input')) {
            return;
        }
        
        // Prevent default behavior for these keys to avoid page scrolling
        if (['Space', 'ArrowUp', 'ArrowDown', 'Delete', 'F11'].includes(event.code)) {
            event.preventDefault();
        }
        
        // If alert is showing, only respond to Space or Delete to dismiss
        if (isBlinking) {
            if (event.code === 'Space' || event.code === 'Delete') {
                stopBlinking();
            }
            return;
        }
        
        // Handle timer controls
        switch (event.code) {
            case 'ArrowUp':
                // Increase minutes
                if (!isRunning) {
                    minutes = Math.min(99, minutes + 1);
                    if (setMinutesInput) setMinutesInput.value = minutes;
                    if (minutesInput) minutesInput.value = minutes;
                    totalSeconds = minutes * 60;
                    updateTimerDisplay(totalSeconds);
                }
                break;
                
            case 'ArrowDown':
                // Decrease minutes
                if (!isRunning) {
                    minutes = Math.max(0, minutes - 1);
                    if (setMinutesInput) setMinutesInput.value = minutes;
                    if (minutesInput) minutesInput.value = minutes;
                    totalSeconds = minutes * 60;
                    updateTimerDisplay(totalSeconds);
                }
                break;
                
            case 'Space':
                // Toggle start/pause
                if (isRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
                break;
                
            case 'Delete':
                // Reset timer
                resetTimer();
                break;
                
            case 'F11':
                // Toggle fullscreen
                toggleFullscreen();
                break;
        }
    }

    function validateMinutes() {
        if (setMinutesInput) {
            let value = parseInt(setMinutesInput.value);
            
            if (isNaN(value) || value < 0) {
                setMinutesInput.value = 0;
            } else if (value > 99) {
                setMinutesInput.value = 99;
            }
        }
        
        if (minutesInput) {
            let value = parseInt(minutesInput.value);
            
            if (isNaN(value) || value < 0) {
                minutesInput.value = 0;
            } else if (value > 99) {
                minutesInput.value = 99;
            }
        }
    }

    function validateSeconds() {
        if (setSecondsInput) {
            let value = parseInt(setSecondsInput.value);
            
            if (isNaN(value) || value < 0) {
                setSecondsInput.value = 0;
            } else if (value > 59) {
                setSecondsInput.value = 59;
            }
        }
        
        if (secondsInput) {
            let value = parseInt(secondsInput.value);
            
            if (isNaN(value) || value < 0) {
                secondsInput.value = 0;
            } else if (value > 59) {
                secondsInput.value = 59;
            }
        }
    }
});

// Handle browser fullscreen changes
 document.addEventListener('fullscreenchange', function() {
     if (!document.fullscreenElement) {
         // Exit all fullscreen modes when browser fullscreen is exited
         document.body.classList.remove('fullscreen', 'text-fullscreen', 'timer-fullscreen');
         isFullscreen = false;
         updateFullscreenButtons();
     }
 });