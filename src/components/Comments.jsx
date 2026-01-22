import { useState, useEffect } from 'react';

export function Comments({ pondId }) {
    const [comments, setComments] = useState([]);
    const [name, setName] = useState('');
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const API_URL = 'http://localhost:3001/api/comments';

    // Load comments
    useEffect(() => {
        fetch(`${API_URL}/${pondId}`)
            .then(res => res.json())
            .then(data => {
                setComments(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load comments", err);
                setLoading(false);
            });
    }, [pondId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Easter Egg for Anna
        if (name.trim().toLowerCase() === 'anna') {
            if (window.confirm("Does Anna want to kiss by the river?")) {
                alert("😘😘😘 (You found the magic spot!)");
            }
            // Don't actually post
            return;
        }

        if (!name || !text) return;

        setSubmitting(true);
        try {
            const res = await fetch(`${API_URL}/${pondId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, text })
            });
            const newComment = await res.json();
            setComments([...comments, newComment]);
            setText('');
            // Keep name for convenience
        } catch (err) {
            console.error("Failed to post comment", err);
            alert("Error posting comment. Ensure backend server is running.");
        }
        setSubmitting(false);
    };

    // Check if Anna is typing for UI hint
    const isAnna = name.trim().toLowerCase() === 'anna';

    return (
        <div style={{ marginTop: '30px', borderTop: '1px solid #ddd', paddingTop: '15px' }}>
            <h3>Ice Gossip</h3>

            {loading ? <div>Loading comments...</div> : (
                <div style={{ marginBottom: '20px' }}>
                    {comments.length === 0 ? (
                        <div style={{ fontStyle: 'italic', color: '#888' }}></div>
                    ) : (
                        <ul style={{ margin: '0' }}>
                            {comments.map(c => (
                                <li key={c.id} style={{ borderBottom: '1px solid #f0f0f0', padding: '10px 0' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                        {c.name}
                                        <span style={{ fontWeight: 'normal', color: '#999', marginLeft: '10px', fontSize: '11px' }}>
                                            {new Date(c.timestamp).toLocaleString()}
                                        </span>
                                    </div>
                                    <div style={{ marginTop: '4px' }}>{c.text}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ backgroundColor: isAnna ? '#fff0f5' : '#f9f9f9', padding: '15px', border: isAnna ? '1px solid #ff69b4' : '1px solid #eee', transition: 'all 0.3s' }}>
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', fontSize: '12px' }}>Who goes there?</label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Sk8er"
                        required
                        style={{ border: isAnna ? '1px solid hotpink' : '1px solid #ccc' }}
                    />
                </div>
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', fontSize: '12px' }}>Scouting report:</label>
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        rows="3"
                        placeholder={isAnna ? "hi cutie :*" : "I saw a fish! Ice was smooth"}
                        required={!isAnna}
                    />
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    style={{
                        backgroundColor: isAnna ? '#ff69b4' : '#eee',
                        color: isAnna ? 'white' : 'black',
                        fontWeight: isAnna ? 'bold' : 'normal',
                        border: isAnna ? 'none' : '1px solid #ccc'
                    }}
                >
                    {isAnna ? '❤️' : (submitting ? 'Sending...' : 'post')}
                </button>
            </form>
        </div>
    );
}
