import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import API_URL from '../config/api';
import api from '../services/api';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, BookOpen } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Drawer } from '@/components/ui';
import { useAuth } from '../contexts/AuthContext';
import SEO from '@/components/shared/SEO';
import { getMediaErrorMessage } from '@/lib/mediaErrors';

export default function SessionRoom() {
    const { id: bookingId } = useParams();
    const navigate = useNavigate();
    const { user, dbUser } = useAuth();

    const PeerRef = useRef(null);
    const [peerLibLoaded, setPeerLibLoaded] = useState(false);
    const [stream, setStream] = useState();
    const [receivingCall, setReceivingCall] = useState(false);
    const [callerSignal, setCallerSignal] = useState();
    const [callAccepted, setCallAccepted] = useState(false);
    const [callEnded, setCallEnded] = useState(false);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');

    const [micOn, setMicOn] = useState(true);
    const [videoOn, setVideoOn] = useState(true);

    const [notesOpen, setNotesOpen] = useState(false);
    const [sessionNotes, setSessionNotes] = useState([]);
    const [newNoteTitle, setNewNoteTitle] = useState('');
    const [newNoteContent, setNewNoteContent] = useState('');
    const [savingNote, setSavingNote] = useState(false);

    const myVideo = useRef();
    const userVideo = useRef();
    const connectionRef = useRef();
    const socket = useRef();
    const streamRef = useRef(null);

    useEffect(() => {
        const verifyBooking = async () => {
            try {
                const userEmail = user?.email || dbUser?.email;
                if (!userEmail) {
                    navigate('/login');
                    return;
                }
                
                const response = await api.get(`/api/bookings/${bookingId}`);
                const booking = response.data;
                
                if (!booking || (booking.studentEmail !== userEmail && booking.tutorEmail !== userEmail)) {
                    navigate('/dashboard');
                    return;
                }
            } catch (error) {
                console.error('Session access error:', error);
                navigate('/dashboard');
            }
        };

        if (bookingId && (user || dbUser)) {
            verifyBooking();
        }
    }, [bookingId, user, dbUser, navigate]);

    function callUser(userToCall, currentStream) {
        const P = PeerRef.current;
        if (!P) return;
        const peer = new P({
            initiator: true,
            trickle: false,
            stream: currentStream
        });

        peer.on('signal', (data) => {
            socket.current.emit('signal', {
                userId: userToCall,
                signal: data,
                room: bookingId
            });
        });

        peer.on('stream', (userStream) => {
            if (userVideo.current) {
                userVideo.current.srcObject = userStream;
            }
        });

        socket.current.on('signal', (data) => {
            setCallAccepted(true);
            peer.signal(data.signal);
        });

        connectionRef.current = peer;
    }

    useEffect(() => {
        // No WebRTC on Vercel (serverless, no persistent connections)
        if (API_URL.includes('vercel')) {
            console.warn('SessionRoom: WebRTC/Video not available on Vercel');
            return;
        }

        import('simple-peer').then(m => {
            PeerRef.current = m.default;
            setPeerLibLoaded(true);
        }).catch((err) => {
            console.error('Failed to load WebRTC Peer library:', err);
        });
    }, []);

    useEffect(() => {
        if (!peerLibLoaded) return;

        socket.current = io(API_URL, {
            withCredentials: true,
            reconnectionAttempts: 3,
            reconnectionDelay: 1000,
            timeout: 5000,
        });

        const s = socket.current;

        // getUserMedia is undefined outside secure contexts, so guard before calling it.
        const mediaRequest = navigator.mediaDevices?.getUserMedia
            ? navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            : Promise.reject(Object.assign(new Error('Media devices unavailable'), { name: 'NotSupportedError' }));

        mediaRequest.then((currentStream) => {
            streamRef.current = currentStream;
            setStream(currentStream);
            if (myVideo.current) {
                myVideo.current.srcObject = currentStream;
            }

            s.emit('join-room', bookingId);

            s.on('user-connected', (newUserId) => {
                // Another user joined, we can initiate a call to them
                callUser(newUserId, currentStream);
            });

            s.on('signal', (data) => {
                // Unified signal handler: forward to active peer, or queue for caller
                if (connectionRef.current && !connectionRef.current.destroyed) {
                    setCallAccepted(true);
                    connectionRef.current.signal(data.signal);
                } else if (!callAccepted) {
                    setReceivingCall(true);
                    setCallerSignal(data.signal);
                }
            });

            s.on('chat-message', (msg) => {
                setMessages(prev => [...prev, msg]);
            });
        }, (err) => {
            // Rejection handler for the media request only (not for errors in the success path).
            console.error('SessionRoom: could not access camera/microphone:', err);
            toast.error(getMediaErrorMessage(err), { id: 'session-media-error', duration: 8000 });
        });

        return () => {
            if (s) {
                s.off('user-connected');
                s.off('signal');
                s.off('chat-message');
                s.disconnect();
            }
            if (connectionRef.current) {
                connectionRef.current.destroy();
                connectionRef.current = null;
            }
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => {
                    track.stop();
                    track.enabled = false;
                });
                streamRef.current = null;
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [peerLibLoaded, bookingId, user, dbUser]);


    const answerCall = () => {
        const P = PeerRef.current;
        if (!P) return;
        setCallAccepted(true);
        const peer = new P({
            initiator: false,
            trickle: false,
            stream: stream
        });

        peer.on('signal', (data) => {
            socket.current.emit('signal', {
                signal: data,
                room: bookingId
            });
        });

        peer.on('stream', (userStream) => {
            if (userVideo.current) {
                userVideo.current.srcObject = userStream;
            }
        });

        peer.signal(callerSignal);
        connectionRef.current = peer;
    };

    const leaveCall = () => {
        setCallEnded(true);
        if (connectionRef.current) {
            connectionRef.current.destroy();
            connectionRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => {
                track.stop();
                track.enabled = false;
            });
            streamRef.current = null;
        }
        navigate(-1);
    };

    const toggleMic = () => {
        // Batch 1 (audit Exec #4): stream is undefined until getUserMedia resolves.
        const audioTrack = stream?.getAudioTracks?.()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            setMicOn(audioTrack.enabled);
        }
    };

    const toggleVideo = () => {
        const videoTrack = stream?.getVideoTracks?.()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            setVideoOn(videoTrack.enabled);
        }
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (messageInput.trim()) {
            const msg = { text: messageInput, sender: 'Me', time: new Date().toLocaleTimeString() };
            socket.current.emit('chat-message', { ...msg, room: bookingId });
            setMessageInput('');
        }
    };

    useEffect(() => {
        if (!notesOpen) return;
        const fetchNotes = async () => {
            try {
                const res = await api.get('/api/ai/notes');
                const all = Array.isArray(res.data) ? res.data : [];
                const filtered = all.filter(n => String(n.sessionId) === String(bookingId));
                setSessionNotes(filtered.length > 0 ? filtered : all.slice(0, 5));
            } catch {
                // Non-blocking fetch failure
            }
        };
        fetchNotes();
    }, [notesOpen, bookingId]);

    const handleSaveNote = async () => {
        if (!newNoteTitle.trim()) {
            toast.error('Please enter a note title');
            return;
        }
        setSavingNote(true);
        try {
            const payload = {
                title: newNoteTitle.trim(),
                content: { body: newNoteContent.trim() },
                sessionId: bookingId && /^[0-9a-fA-F]{24}$/.test(bookingId) ? bookingId : null,
            };
            const res = await api.post('/api/ai/notes', payload);
            toast.success('Study note saved successfully');
            setSessionNotes(prev => [res.data, ...prev]);
            setNewNoteTitle('');
            setNewNoteContent('');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to save note');
        } finally {
            setSavingNote(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col md:flex-row">
          <SEO title="Session Room | eTuitionBD" noIndex />
            {/* Main Video Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
                {/* Top-left Quick Study Notes Drawer Button */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNotesOpen(true)}
                        className="bg-gray-800/80 hover:bg-gray-700 text-white border-gray-700 text-xs flex items-center gap-1.5"
                    >
                        <BookOpen className="size-3.5 text-primary" />
                        <span>Study Notes</span>
                    </Button>
                </div>

                {callAccepted && !callEnded ? (
                    <video playsInline ref={userVideo} autoPlay className="size-full max-h-[80vh] object-cover rounded-xl bg-black" />
                ) : (
                    <div className="size-full max-h-[80vh] flex items-center justify-center bg-gray-800 rounded-xl">
                        {receivingCall && !callAccepted ? (
                            <div className="text-center">
                                <h3 className="text-xl mb-4">Someone is joining the session...</h3>
                                <Button onClick={answerCall} className="bg-success hover:bg-success/90">Accept Connection</Button>
                            </div>
                        ) : (
                            <h2 className="text-2xl text-gray-400">Waiting for others to join...</h2>
                        )}
                    </div>
                )}

                {/* My Video (PiP) */}
                {stream && (
                    <div className="absolute bottom-24 right-3 w-28 h-20 sm:right-8 sm:w-48 sm:h-32 bg-black rounded-lg overflow-hidden border-2 border-gray-700 shadow-xl">
                        <video playsInline muted ref={myVideo} autoPlay className="size-full object-cover" />
                    </div>
                )}

                {/* Controls */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-800/80 px-6 py-3 rounded-full">
                    <Button variant="outline" size="icon" className={`rounded-full ${!micOn && 'bg-destructive text-white border-destructive hover:bg-destructive/90'}`} onClick={toggleMic}>
                        {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
                    </Button>
                    <Button variant="outline" size="icon" className={`rounded-full ${!videoOn && 'bg-destructive text-white border-destructive hover:bg-destructive/90'}`} onClick={toggleVideo}>
                        {videoOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full bg-gray-800 text-white border-gray-700 hover:bg-gray-700"
                        onClick={() => setNotesOpen(true)}
                        title="Study Notes & Porua AI"
                    >
                        <BookOpen className="size-5 text-primary" />
                    </Button>
                    <Button variant="destructive" size="icon" className="rounded-full size-12" onClick={leaveCall}>
                        <PhoneOff className="size-6" />
                    </Button>
                </div>
            </div>

            {/* Chat Sidebar */}
            <div className="w-full md:w-80 bg-gray-800 border-l border-gray-700 flex flex-col h-[50vh] md:h-screen md:max-h-screen">
                <div className="p-4 border-b border-gray-700 flex items-center gap-2">
                    <MessageSquare className="size-5" />
                    <h3 className="font-medium">Session Chat</h3>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.sender === 'Me' ? 'items-end' : 'items-start'}`}>
                            <div className={`px-4 py-2 rounded-lg max-w-[85%] ${msg.sender === 'Me' ? 'bg-primary text-white rounded-tr-sm' : 'bg-gray-700 text-white rounded-tl-sm'}`}>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                            <span className="text-xs text-gray-400 mt-1">{msg.time}</span>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-700">
                    <form onSubmit={sendMessage} className="flex gap-2">
                        <input
                            type="text"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                        />
                        <Button type="submit" size="sm" className="bg-primary hover:bg-primary/90">Send</Button>
                    </form>
                </div>
            </div>

            {/* Slide-Over Porua Study Notes Drawer */}
            <Drawer
                open={notesOpen}
                onOpenChange={setNotesOpen}
                title="Study Notes & Porua AI"
                description="Capture key formulas, lesson notes, and homework without leaving the live session."
                side="right"
                className="bg-gray-900 border-gray-800 text-white sm:max-w-md flex flex-col h-full"
            >
                <div className="flex flex-col h-full gap-4 pt-2">
                    <div className="space-y-3">
                        <input
                            type="text"
                            placeholder="Note Title (e.g. Higher Math: Trigonometry)"
                            value={newNoteTitle}
                            onChange={(e) => setNewNoteTitle(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-primary"
                        />
                        <textarea
                            placeholder="Write session summary, formulas, or homework tasks..."
                            rows={5}
                            value={newNoteContent}
                            onChange={(e) => setNewNoteContent(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-primary resize-none"
                        />
                        <Button
                            onClick={handleSaveNote}
                            disabled={savingNote || !newNoteTitle.trim()}
                            className="w-full bg-primary hover:bg-primary/90 text-white text-xs font-semibold"
                        >
                            {savingNote ? 'Saving...' : 'Save Study Note'}
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pt-3 border-t border-gray-800">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            Session Notes ({sessionNotes.length})
                        </h4>
                        {sessionNotes.length === 0 ? (
                            <p className="text-xs text-gray-500 italic py-4 text-center">
                                No notes recorded for this session yet.
                            </p>
                        ) : (
                            sessionNotes.map((note) => (
                                <div key={note._id || note.id} className="p-3 bg-gray-800/80 rounded-lg border border-gray-700/60 text-xs space-y-1">
                                    <div className="font-semibold text-white">{note.title}</div>
                                    <div className="text-gray-300 whitespace-pre-wrap">
                                        {typeof note.content === 'string'
                                            ? note.content
                                            : (note.content?.body || note.content?.text || JSON.stringify(note.content))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </Drawer>
        </div>
    );
}
