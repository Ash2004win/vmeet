const express = require("express");
const cors = require("cors");
const { RtcTokenBuilder, RtcRole } = require("agora-access-token");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/agora-token", (req, res) => {
  const channelName = req.query.channelName;
  const uid = Number(req.query.uid || 0);

  if (!channelName) {
    return res.status(400).json({
      error: "channelName is required",
    });
  }

  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;

  if (!appId || !appCertificate) {
    return res.status(500).json({
      error: "Agora credentials are missing",
    });
  }

  const role = RtcRole.PUBLISHER;
  const expireTimeInSeconds = 3600;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

  const token = RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    role,
    privilegeExpiredTs
  );

  res.json({
    token,
    appId,
    channelName,
    uid,
    expiresIn: expireTimeInSeconds,
  });
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Token server running on port ${process.env.PORT || 5000}`);
});