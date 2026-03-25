import dotenv from "dotenv";
dotenv.config();

import nodemailer from "nodemailer";
import { google } from "googleapis";

const OAuth2 = google.auth.OAuth2;

const oauth2Client = new OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  "https://developers.google.com/oauthplayground"
);

const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

if (!refreshToken) {
  throw new Error("REFRESH TOKEN MISSING ");
}

oauth2Client.setCredentials({
  refresh_token: refreshToken,
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const accessToken = await oauth2Client.getAccessToken();


    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.GOOGLE_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: refreshToken,
        accessToken: accessToken?.token || accessToken,
      },
    });

    const result = await transporter.sendMail({
      from: `Your App <${process.env.GOOGLE_USER}>`,
      to,
      subject,
      html,
    });

    console.log("Email sent ");
  } catch (error) {
    console.log("Mail Error ", error.message);
  }
};