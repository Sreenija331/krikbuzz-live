
import React, { useEffect, useState } from "react";
import {
    connectWebSocket,
    disconnectWebSocket
} from "./websocket/WebSocketService";
import api from "./services/api";
import Auth from "./Auth";
import "./App.css";

function getSavedUser() {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!savedUser || !token || savedUser === "undefined") {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
    }

    try {
        const parsedUser = JSON.parse(savedUser);

        if (!parsedUser || typeof parsedUser !== "object") {
            throw new Error("Invalid saved user");
        }

        return parsedUser;
    } catch (error) {
        console.error("Invalid user data in localStorage:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
    }
}

function App() {

    const [user, setUser] = useState(getSavedUser);

    const [latestBall, setLatestBall] = useState(null);
    const [scoreboard, setScoreboard] = useState(null);
    const [scoreboardLoading, setScoreboardLoading] = useState(true);

    const [connectionStatus, setConnectionStatus] = useState("Connecting...");
    const [error, setError] = useState("");
    const [commentary, setCommentary] = useState("");

    // Ask the Match
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [askError, setAskError] = useState("");
    const [askLoading, setAskLoading] = useState(false);

    // Predictions
    const [predictionBucket, setPredictionBucket] = useState("");
    const [predictionMessage, setPredictionMessage] = useState("");
    const [predictionError, setPredictionError] = useState("");
    const [predictionLoading, setPredictionLoading] = useState(false);
    const [submittedPredictionKey, setSubmittedPredictionKey] = useState("");

    // Fan Chat
    const [chatMessages, setChatMessages] = useState([]);
    const [chatText, setChatText] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const [chatError, setChatError] = useState("");
    const [chatHistoryLoading, setChatHistoryLoading] = useState(true);

    const MATCH_KEY = "demo";

    const predictionInnings =
        latestBall?.innings || scoreboard?.innings || 1;

    const predictionOver = latestBall
        ? Number(latestBall.overNumber) + 1
        : 1;

    const predictionKey = `${predictionInnings}-${predictionOver}`;

    // Normalize REST and WebSocket chat messages
    const normalizeChatMessage = (message) => ({
        id: message.id,
        userId: message.userId ?? message.user?.id,
        userName:
            message.userName ||
            message.user?.name ||
            message.user?.username ||
            "Fan",
        text: message.text || "",
        createdAt: message.createdAt
    });

    // Add chat message without duplicates
    const addChatMessage = (message) => {
        const normalized = normalizeChatMessage(message);

        if (!normalized.id || !normalized.text) return;

        setChatMessages((previous) => {
            const alreadyExists = previous.some(
                (item) => String(item.id) === String(normalized.id)
            );

            if (alreadyExists) return previous;

            return [...previous, normalized];
        });
    };

    // Extract error message safely
    const getErrorMessage = (err, fallback) => {
        const data = err.response?.data;

        if (typeof data === "string") return data;

        return data?.message || data?.error || fallback;
    };

    // Format chat timestamp
    const formatChatTime = (dateValue) => {
        if (!dateValue) return "";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "";

        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // Login
    const handleLogin = (loggedInUser) => {
        if (!loggedInUser) return;

        setUser(loggedInUser);
    };

    // Logout
    const handleLogout = () => {
        disconnectWebSocket();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setScoreboard(null);
        setLatestBall(null);
        setScoreboardLoading(true);
        setError("");
        setCommentary("");
        setChatMessages([]);
        setChatText("");
        setChatHistoryLoading(true);
        setConnectionStatus("Disconnected");
    };

    // Load scoreboard
    const loadScoreboard = async (innings, showLoading = false) => {

        if (showLoading) {
            setScoreboardLoading(true);
        }

        try {
            const response = await api.get(
                `/scoreboard/${MATCH_KEY}/${innings}`
            );

            setScoreboard(response.data);
            setError("");

        } catch (err) {
            console.error("Scoreboard error:", err);

            setError(
                "Unable to load scoreboard. Please check your connection."
            );

        } finally {
            if (showLoading) {
                setScoreboardLoading(false);
            }
        }
    };

    // Load previous chat messages
    const loadChatMessages = async () => {
        try {
            setChatHistoryLoading(true);
            setChatError("");

            const response = await api.get(
                `/matches/${MATCH_KEY}/chat`
            );

            const messages = Array.isArray(response.data)
                ? response.data
                : [];

            setChatMessages(
                messages
                    .map(normalizeChatMessage)
                    .filter((message) => message.id && message.text)
            );

        } catch (err) {
            console.error("Chat history error:", err);

            setChatError(
                getErrorMessage(err, "Unable to load chat messages.")
            );
        } finally {
            setChatHistoryLoading(false);
        }
    };

    // Send chat message
    const handleSendChat = async (e) => {
        e.preventDefault();

        const messageText = chatText.trim();

        if (!messageText) {
            setChatError("Please enter a message.");
            return;
        }

        if (messageText.length > 500) {
            setChatError("Message cannot exceed 500 characters.");
            return;
        }

        try {
            setChatLoading(true);
            setChatError("");

            const response = await api.post(
                `/matches/${MATCH_KEY}/chat`,
                { text: messageText }
            );

            addChatMessage(response.data);
            setChatText("");

        } catch (err) {
            console.error("Send chat error:", err);

            setChatError(
                getErrorMessage(err, "Unable to send your message.")
            );
        } finally {
            setChatLoading(false);
        }
    };

    // Ask the Match
    const handleAskQuestion = async (e) => {
        e.preventDefault();

        if (!question.trim()) {
            setAskError("Please enter a question.");
            return;
        }

        try {
            setAskLoading(true);
            setAskError("");
            setAnswer("");

            const response = await api.post(
                `/matches/${MATCH_KEY}/ask`,
                { question: question.trim() }
            );

            setAnswer(response.data.answer);

        } catch (err) {
            console.error("Ask match error:", err);

            setAskError(
                getErrorMessage(err, "Unable to get an answer.")
            );
        } finally {
            setAskLoading(false);
        }
    };

    // Submit Prediction
    const handlePrediction = async (e) => {
        e.preventDefault();

        if (!predictionBucket) {
            setPredictionError("Please select a runs prediction.");
            return;
        }

        if (submittedPredictionKey === predictionKey) {
            setPredictionError(
                "You have already submitted a prediction for this over."
            );
            return;
        }

        try {
            setPredictionLoading(true);
            setPredictionError("");
            setPredictionMessage("");

            await api.post(
                `/matches/${MATCH_KEY}/predictions`,
                {
                    innings: predictionInnings,
                    over: predictionOver,
                    bucket: predictionBucket
                }
            );

            setPredictionMessage(
                `Prediction submitted successfully for innings ${predictionInnings}, over ${predictionOver}!`
            );

            setSubmittedPredictionKey(predictionKey);
            setPredictionBucket("");

        } catch (err) {
            console.error("Prediction error:", err);

            setPredictionError(
                getErrorMessage(
                    err,
                    "Unable to submit prediction. The over may already be locked."
                )
            );
        } finally {
            setPredictionLoading(false);
        }
    };

    // Initialize dashboard and WebSocket
    useEffect(() => {
        if (!user) return;

        let active = true;

        const initializeScoreboard = async () => {

            setScoreboardLoading(true);
            setError("");

            try {
                const response = await api.get(
                    `/matches/${MATCH_KEY}/balls?since=0`
                );

                if (!active) return;

                const balls = response.data.balls || [];

                if (balls.length > 0) {
                    const lastBall = balls[balls.length - 1];

                    setLatestBall(lastBall);

                    await loadScoreboard(lastBall.innings, true);

                } else {
                    await loadScoreboard(1, true);
                }

            } catch (err) {
                console.error("Initial scoreboard error:", err);

                if (active) {
                    setError(
                        "Unable to load ball history. Please check your connection."
                    );

                    setScoreboardLoading(false);
                }
            }
        };

        initializeScoreboard();
        loadChatMessages();

        // Connect WebSocket
        connectWebSocket((data) => {
            if (!active) return;

            console.log("WebSocket event received:", data);

            if (data.type === "commentary") {
                setCommentary(data.commentary);
                return;
            }

            if (data.type === "chat") {
                addChatMessage(data);
                return;
            }

            if (data.type === "ball") {
                setLatestBall(data);
                loadScoreboard(data.innings);
            }
        });

        setConnectionStatus("Live connection active");

        return () => {
            active = false;
            disconnectWebSocket();
        };

    }, [user]);

    // Show login/signup
    if (!user) {
        return <Auth onLogin={handleLogin} />;
    }

    return (
        <div className="app-container">

            {/* HEADER */}
            <header className="topbar">
                <div className="brand">
                    <div className="brand-icon">🏏</div>
                    <div>
                        <h1>KRIKBUZZ <span>LIVE</span></h1>
                        <p>CRICKET LIVE CENTRE</p>
                    </div>
                </div>

                <div className="topbar-right">
                    <div className="live-status">
                        <span className="live-dot"></span>
                        LIVE
                    </div>

                    <div className="profile">
                        <div className="profile-avatar">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="profile-details">
                            <strong>{user.name}</strong>
                            <span>{user.role}</span>
                        </div>
                    </div>

                    <button className="logout-btn" onClick={handleLogout}>
                        Logout ↗
                    </button>
                </div>
            </header>

            <main>

                {/* WELCOME */}
                <section className="welcome-section">
                    <div>
                        <p className="eyebrow">
                            MATCH CENTRE / LIVE COVERAGE
                        </p>

                        <h2>Welcome back, {user.name}!</h2>

                        <p className="welcome-subtitle">
                            Follow every delivery. Stay ahead of the game.
                        </p>
                    </div>

                    <div className="connection-status">
                        <span className="live-dot"></span>
                        {connectionStatus}
                    </div>
                </section>

                {/* LIVE SCOREBOARD */}
                <section className="scoreboard-card">
                    <div className="scoreboard-top">
                        <div>
                            <span className="match-tag">
                                INTERNATIONAL MATCH
                            </span>
                            <h2>Live Scoreboard</h2>
                        </div>

                        <span className="live-pill">● LIVE NOW</span>
                    </div>

                    {scoreboard ? (
                        <>
                            <div className="teams">
                                <div className="team">
                                    <div className="team-flag">🇮🇳</div>
                                    <div>
                                        <span className="team-label">TEAM 01</span>
                                        <h3>{scoreboard.team1}</h3>
                                    </div>
                                </div>

                                <div className="versus">VS</div>

                                <div className="team team-right">
                                    <div className="team-flag">🇦🇺</div>
                                    <div>
                                        <span className="team-label">TEAM 02</span>
                                        <h3>{scoreboard.team2}</h3>
                                    </div>
                                </div>
                            </div>

                            <div className="score-display">
                                <p>CURRENT INNINGS</p>

                                <h1>
                                    {scoreboard.totalRuns}
                                    <span> / {scoreboard.wickets}</span>
                                </h1>

                                <span className="innings-label">
                                    Innings {scoreboard.innings}
                                </span>
                            </div>

                            <div className="score-stats">
                                <div className="stat-item">
                                    <span>OVERS</span>
                                    <strong>{scoreboard.overs}</strong>
                                </div>

                                <div className="stat-item">
                                    <span>RUN RATE</span>
                                    <strong>{scoreboard.runRate}</strong>
                                </div>

                                <div className="stat-item">
                                    <span>LEGAL BALLS</span>
                                    <strong>{scoreboard.legalDeliveries}</strong>
                                </div>
                            </div>
                        </>
                    ) : scoreboardLoading ? (
                        <div className="loading-state" role="status">
                            Loading live scoreboard...
                        </div>
                    ) : error ? (
                        <div className="error-message" role="alert">
                            {error}
                        </div>
                    ) : (
                        <div className="empty-state">
                            Scoreboard data is currently unavailable.
                        </div>
                    )}
                </section>

                {/* LATEST BALL AND COMMENTARY */}
                <section className="dashboard-grid">

                    <div className="content-card">
                        <div className="card-heading">
                            <div className="heading-icon">🏏</div>
                            <div>
                                <h3>Latest Delivery</h3>
                                <p>Ball-by-ball updates</p>
                            </div>
                        </div>

                        {latestBall ? (
                            <>
                                <div className="ball-highlight">
                                    <span className="ball-label">
                                        LATEST BALL
                                    </span>

                                    <strong>
                                        {latestBall.overNumber}.{latestBall.ballNumber}
                                    </strong>

                                    <span className="ball-result">
                                        {latestBall.wicket
                                            ? "WICKET"
                                            : latestBall.runs === 4
                                            ? "FOUR!"
                                            : latestBall.runs === 6
                                            ? "SIX!"
                                            : `${latestBall.runs} RUNS`}
                                    </span>
                                </div>

                                <div className="delivery-details">
                                    <div>
                                        <span>Innings</span>
                                        <strong>{latestBall.innings}</strong>
                                    </div>

                                    <div>
                                        <span>Runs</span>
                                        <strong>{latestBall.runs}</strong>
                                    </div>

                                    <div>
                                        <span>Extras</span>
                                        <strong>{latestBall.extras}</strong>
                                    </div>

                                    <div>
                                        <span>Wicket</span>
                                        <strong>
                                            {latestBall.wicket ? "Yes" : "No"}
                                        </strong>
                                    </div>
                                </div>

                                <p className="sequence">
                                    Delivery sequence: #{latestBall.seq}
                                </p>
                            </>
                        ) : (
                            <div className="empty-state">
                                Waiting for live ball updates...
                            </div>
                        )}
                    </div>

                    <div className="content-card commentary-card">
                        <div className="card-heading">
                            <div className="heading-icon">🎙️</div>
                            <div>
                                <h3>Live Commentary</h3>
                                <p>Delivery insights</p>
                            </div>
                        </div>

                        {commentary ? (
                            <div className="commentary-content">
                                <span className="commentary-label">
                                    LATEST COMMENTARY
                                </span>
                                <p>{commentary}</p>
                            </div>
                        ) : (
                            <div className="empty-state">
                                Waiting for commentary...
                            </div>
                        )}
                    </div>

                </section>

                {/* PREDICTIONS */}
                <section className="content-card prediction-card">

                    <div className="card-heading">
                        <div className="heading-icon">🎯</div>

                        <div>
                            <h3>Over Predictions</h3>
                            <p>Predict the total runs in the next over</p>
                        </div>
                    </div>

                    <div className="prediction-info">
                        <div className="prediction-detail">
                            <span>INNINGS</span>
                            <strong>{predictionInnings}</strong>
                        </div>

                        <div className="prediction-detail">
                            <span>OVER</span>
                            <strong>{predictionOver}</strong>
                        </div>
                    </div>

                    <form onSubmit={handlePrediction}>
                        <p className="prediction-question">
                            How many runs will be scored in this over?
                        </p>

                        <div className="prediction-options">
                            {["0-5", "6-10", "11+"].map((bucket) => (
                                <button
                                    key={bucket}
                                    type="button"
                                    className={
                                        predictionBucket === bucket
                                            ? "prediction-option selected"
                                            : "prediction-option"
                                    }
                                    aria-pressed={predictionBucket === bucket}
                                    onClick={() => {
                                        setPredictionBucket(bucket);
                                        setPredictionError("");
                                        setPredictionMessage("");
                                    }}
                                    disabled={
                                        submittedPredictionKey === predictionKey ||
                                        predictionLoading
                                    }
                                >
                                    {bucket}
                                </button>
                            ))}
                        </div>

                        <button
                            type="submit"
                            className="prediction-submit"
                            disabled={
                                predictionLoading ||
                                submittedPredictionKey === predictionKey
                            }
                        >
                            {predictionLoading
                                ? "Submitting..."
                                : submittedPredictionKey === predictionKey
                                ? "Prediction Submitted"
                                : "Submit Prediction"}
                        </button>
                    </form>

                    {predictionMessage && (
                        <p className="prediction-success" role="status">
                            ✓ {predictionMessage}
                        </p>
                    )}

                    {predictionError && (
                        <p className="prediction-error" role="alert">
                            {predictionError}
                        </p>
                    )}
                </section>

                {/* FAN CHAT */}
                <section className="content-card fan-chat-card">

                    <div className="card-heading">
                        <div className="heading-icon">💬</div>
                        <div>
                            <h3>Fan Chat</h3>
                            <p>Chat with other fans watching the match</p>
                        </div>
                    </div>

                    <div className="chat-messages" aria-live="polite">

                        {chatHistoryLoading ? (
                            <div className="empty-state">
                                Loading chat messages...
                            </div>
                        ) : chatMessages.length === 0 ? (
                            <div className="empty-state">
                                No messages yet. Be the first to start the conversation!
                            </div>
                        ) : (
                            chatMessages.map((message) => (
                                <div className="chat-message" key={message.id}>
                                    <div className="chat-avatar">
                                        {message.userName?.charAt(0)?.toUpperCase() || "F"}
                                    </div>

                                    <div className="chat-message-content">
                                        <div className="chat-message-header">
                                            <strong>{message.userName}</strong>
                                            <span>
                                                {formatChatTime(message.createdAt)}
                                            </span>
                                        </div>

                                        <p>{message.text}</p>
                                    </div>
                                </div>
                            ))
                        )}

                    </div>

                    {chatError && (
                        <p className="chat-error" role="alert">
                            {chatError}
                        </p>
                    )}

                    <form className="chat-form" onSubmit={handleSendChat}>
                        <input
                            type="text"
                            value={chatText}
                            onChange={(e) => {
                                setChatText(e.target.value);
                                setChatError("");
                            }}
                            placeholder="Share your thoughts about the match..."
                            maxLength={500}
                            aria-label="Chat message"
                        />

                        <button
                            type="submit"
                            disabled={chatLoading || !chatText.trim()}
                        >
                            {chatLoading ? "Sending..." : "Send ➤"}
                        </button>
                    </form>

                    <div className="chat-footer">
                        <span>{chatText.length}/500 characters</span>
                        <span>Keep the chat respectful 🏏</span>
                    </div>

                </section>

                {/* ASK THE MATCH */}
                <section className="ask-card">

                    <div className="ask-header">
                        <div className="ai-icon">🤖</div>

                        <div>
                            <p className="eyebrow">AI MATCH ASSISTANT</p>
                            <h2>Ask the Match</h2>

                            <p>
                                Have a question? Get answers from live match data.
                            </p>
                        </div>
                    </div>

                    <form className="ask-form" onSubmit={handleAskQuestion}>
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Example: How many runs have been scored?"
                        />

                        <button type="submit" disabled={askLoading}>
                            {askLoading ? "Thinking..." : "Ask AI →"}
                        </button>
                    </form>

                    {askError && (
                        <p className="ask-error">{askError}</p>
                    )}

                    {answer && (
                        <div className="answer-box">
                            <span>🤖 MATCH ASSISTANT</span>
                            <p>{answer}</p>
                        </div>
                    )}

                </section>

            </main>

            {/* FOOTER */}
            <footer className="footer">
                <p>🏏 KRIKBUZZ LIVE</p>
                <span>Real-time cricket. One ball at a time.</span>
            </footer>

        </div>
    );
}

export default App;
