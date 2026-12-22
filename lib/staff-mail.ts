import nodemailer from "nodemailer";
import tls from "node:tls";

// Workers needs the hostname for its outbound TLS socket. Supply an already
// secured socket so Nodemailer doesn't first resolve the host to an IP.
function getSocket(
  _: unknown,
  done: (error: Error | null, options?: object) => void,
) {
  const host = "smtp.gmail.com";
  const socket = tls.connect({
    host,
    servername: host,
    port: 465,
    rejectUnauthorized: true,
  });
  const timer = setTimeout(
    () => socket.destroy(new Error("SMTP timeout")),
    7000,
  );
  function onError(error: Error) {
    clearTimeout(timer);
    socket.removeListener("secureConnect", ready);
    done(error);
  }
  function ready() {
    clearTimeout(timer);
    socket.removeListener("error", onError);
    done(null, { connection: socket, secured: true });
  }
  socket.once("error", onError);
  socket.once("secureConnect", ready);
}

export function staffTransport() {
  const e = process.env;
  const port = Number(e.SMTP_PORT) || 465;
  const worker = e.EDGE_WORKER === "1";
  if (worker && (e.SMTP_HOST !== "smtp.gmail.com" || port !== 465))
    throw new Error("Unexpected Worker mail endpoint");
  const options = {
    host: e.SMTP_HOST,
    port,
    secure: true,
    auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
    connectionTimeout: 7000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    ...(worker ? { getSocket } : {}),
  };
  return nodemailer.createTransport(options);
}
