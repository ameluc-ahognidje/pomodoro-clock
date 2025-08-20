
function formatTimeInMinutes(ms) {
    let minutes = Math.floor(ms / 60000);
    minutes = minutes < 10 ? '0' + minutes : minutes;
    return String(minutes);
}

function formatTimeInSeconds(ms) {
    let seconds = Math.floor((ms % 60000) / 1000);
    seconds = seconds < 10 ? '0' + seconds : seconds;
    return String(seconds);
}

function StepControl({ label, value, increment, decrement }) {
    return (
        <>
            <div className="frame" id={`${label}-label`}>{`${label.charAt(0).toUpperCase() + label.slice(1)} Length`}</div>
            <div className="frame button-container">
                <button id={`${label}-decrement`} onClick={decrement}>-</button>
                <div className="frame"  id={`${label}-length`}>{value}</div>
                <button id={`${label}-increment`} onClick={increment}>+</button>
            </div>
        </>
    );
}

function TimerControl({ startCount, resetCount, timerState}) {
    return (
        <>
            <button id="start_stop" onClick={startCount}>{timerState}</button>
            <button id="reset" onClick={resetCount}>Reset</button>
        </>
    );
}

function Displayer({ label, timer }) {
    return (
        <>
            <div id="timer-label" className="frame">{label}</div>
            <div id="time-left" className="frame">{timer}</div>
        </>
    )
}

function Header() {
    return <h1>25 + 5 Clock</h1>
}

function Footer() {
    return <div>made by Améluc A.</div>
}

function App() {
    const [ rest, setRest ] = React.useState(300000);
    const [ session, setSession ] = React.useState(1500000);
    const [ isTimerRunning, setIsTimerRunning ] = React.useState(false);
    const [ intervalId, setIntervalId ] = React.useState(null);
    const [ timerLabel, setTimerLabel ] = React.useState("Session");
    const [ currentTime, setCurrentTime ] = React.useState(null);
    const [ pausedTime, setPausedTime ] = React.useState(null);
    const buzzerRef = React.useRef(null);


    function handleSessionIncrement() {
        setSession(prevSession => prevSession == 3600000 ? prevSession : prevSession += 60000)
    }
    function handleSessionDecrement() {
        setSession(prevSession => prevSession == 60000 ? prevSession : prevSession -= 60000)
    }
    function handleSessionCountdown() {
        setCurrentTime(pausedTime != null ? pausedTime : session);
        if (isTimerRunning) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
        } else {
            const id = setInterval(() => {
                setCurrentTime((prevTime) => {
                    if (prevTime == 0) {
                        playBuzzerSound();
                        clearInterval(id);
                        setIsTimerRunning(false);
                        setTimerLabel("Break");
                        handleBreakCountdown();
                        return prevTime
                    } else {
                        return prevTime - 1000;
                    };
                });
            }, 1000);
            setIntervalId(id);
            setIsTimerRunning(true);
        }
    }

    function handleBreakIncrement() {
        setRest(prevRest => prevRest == 3600000 ? prevRest : prevRest += 60000);
    }
    function handleBreakDecrement() {
        setRest(prevRest => prevRest == 60000 ? prevRest : prevRest -= 60000);
    }
    function handleBreakCountdown() {
        setCurrentTime(pausedTime != null ? pausedTime : rest);
        if (isTimerRunning) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
        } else {
            const id = setInterval(() => {
                setCurrentTime((prevTime) => {
                    if (prevTime == 0) {
                        playBuzzerSound();
                        clearInterval(id);
                        setIsTimerRunning(false);
                        setTimerLabel("Session");
                        handleSessionCountdown()
                        return prevTime
                    } else {
                        return prevTime - 1000;
                    }
                }
            )}, 1000);
            setIntervalId(id);
            setIsTimerRunning(true);
        }
    }
    function handlePause() {
        setPausedTime(currentTime); // Store the current time when paused
        clearInterval(intervalId); // Stop the interval
        setIsTimerRunning(false);
    }

    // Resume functionality: resume from the paused time
    function handleResume() {
        if (timerLabel === "Session") {
            handleSessionCountdown(); // Resume session countdown
        } else {
            handleBreakCountdown(); // Resume break countdown
        }
    }

    function playBuzzerSound() {
        if (buzzerRef.current) {
            buzzerRef.current.play();
        }
    }

    function handleTimerReset() {
        setIsTimerRunning(false);
        setRest(300000);
        setSession(1500000);
        setTimerLabel("Session");
        setCurrentTime(session);
        setPausedTime(null);
        if (intervalId) {
            clearInterval(intervalId)
        }
        if (buzzerRef.current) {
            buzzerRef.current.pause();
            buzzerRef.current.currentTime = 0;
        }
    }

    return (
        <>
            <audio id="beep" ref={buzzerRef} src="buzzer.wav" />
            <Header />
            <div className="frame control-group-1">
                <div className="frame break-group">
                    <StepControl
                        label={"break"}
                        value={`${Number(formatTimeInMinutes(rest))}`}
                        increment={handleBreakIncrement}
                        decrement={handleBreakDecrement}
                    />
                </div>
                <div className="frame session-group">
                    <StepControl
                        label={"session"}
                        value={`${Number(formatTimeInMinutes(session))}`}
                        increment={handleSessionIncrement}
                        decrement={handleSessionDecrement}
                    />
                </div>
            </div>
            <div>
                <Displayer
                    label={timerLabel}
                    timer={
                        isTimerRunning || pausedTime !== null ?
                        `${formatTimeInMinutes(currentTime)}:${formatTimeInSeconds(currentTime)}` :
                        `${formatTimeInMinutes(session)}:${formatTimeInSeconds(session)}`
                    }
                />
            </div>
            <div>
                <TimerControl
                    startCount={ isTimerRunning ? handlePause : handleResume }
                    resetCount={handleTimerReset}
                    timerState={ isTimerRunning ? "Pause" : "Start" }
                />
            </div>
            <Footer />
        </>
    );
}

const root = ReactDOM.createRoot(document.querySelector("#root"));
root.render(<App />);
