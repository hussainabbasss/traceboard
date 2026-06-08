const ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];

interface PeerConnectionBundle {
  connection: RTCPeerConnection;
  remoteAudio: HTMLAudioElement;
}

interface CreatePeerConnectionOptions {
  remoteUserId: string;
  localStream: MediaStream;
  isInitiator: boolean;
  selfUserId: string;
  sendSignal: (signal: {
    signalType: "offer" | "answer" | "ice";
    fromUserId: string;
    toUserId: string;
    payload: string;
  }) => void;
}

async function createPeerConnection({
  remoteUserId,
  localStream,
  isInitiator,
  selfUserId,
  sendSignal,
}: CreatePeerConnectionOptions): Promise<PeerConnectionBundle> {
  const connection = new RTCPeerConnection({ iceServers: ICE_SERVERS });

  for (const track of localStream.getTracks()) {
    connection.addTrack(track, localStream);
  }

  const remoteAudio = new Audio();
  remoteAudio.autoplay = true;

  connection.ontrack = (event) => {
    const [stream] = event.streams;
    if (stream) {
      remoteAudio.srcObject = stream;
    }
  };

  connection.onicecandidate = (event) => {
    if (!event.candidate) {
      return;
    }

    sendSignal({
      signalType: "ice",
      fromUserId: selfUserId,
      toUserId: remoteUserId,
      payload: JSON.stringify(event.candidate.toJSON()),
    });
  };

  if (isInitiator) {
    const offer = await connection.createOffer();
    await connection.setLocalDescription(offer);
    sendSignal({
      signalType: "offer",
      fromUserId: selfUserId,
      toUserId: remoteUserId,
      payload: JSON.stringify(offer),
    });
  }

  return { connection, remoteAudio };
}

async function applyRemoteOffer(
  bundle: PeerConnectionBundle,
  offer: RTCSessionDescriptionInit,
  selfUserId: string,
  remoteUserId: string,
  sendSignal: CreatePeerConnectionOptions["sendSignal"]
) {
  await bundle.connection.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await bundle.connection.createAnswer();
  await bundle.connection.setLocalDescription(answer);
  sendSignal({
    signalType: "answer",
    fromUserId: selfUserId,
    toUserId: remoteUserId,
    payload: JSON.stringify(answer),
  });
}

async function applyRemoteAnswer(
  bundle: PeerConnectionBundle,
  answer: RTCSessionDescriptionInit
) {
  await bundle.connection.setRemoteDescription(new RTCSessionDescription(answer));
}

async function applyRemoteIceCandidate(
  bundle: PeerConnectionBundle,
  candidate: RTCIceCandidateInit
) {
  await bundle.connection.addIceCandidate(new RTCIceCandidate(candidate));
}

function closePeerConnection(bundle: PeerConnectionBundle) {
  bundle.connection.ontrack = null;
  bundle.connection.onicecandidate = null;
  bundle.connection.close();
  bundle.remoteAudio.srcObject = null;
}

export {
  applyRemoteAnswer,
  applyRemoteIceCandidate,
  applyRemoteOffer,
  closePeerConnection,
  createPeerConnection,
  type PeerConnectionBundle,
};
