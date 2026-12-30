import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function History({ profileId }) {
  const [reviews, setReviews] = useState(null); // null means: still loading
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profileId) return;
    api(`/profiles/${profileId}/reviews`).then(setReviews).catch((err) => setError(err.message));
  }, [profileId]);

  if (!profileId) return <p>Please add a profile first.</p>;
  if (error) return <p role="alert" className="error">{error}</p>;
  if (!reviews) return <p role="status">Loading…</p>;

  return (
    <>
      <h1>Saved feedback</h1>
      {reviews.map((review) => (
        <article key={review._id} className="review">
          <span className="tag">{review.rubric}</span> <small>{new Date(review.createdAt).toLocaleString()}</small>
          <h2>{review.question}</h2>
          <p className="notes"><strong>Your answer:</strong> {review.answer}</p>
          <p className="notes">{review.feedback}</p>
        </article>
      ))}
      {!reviews.length && <p>No feedback for this profile yet.</p>}
    </>
  );
}
