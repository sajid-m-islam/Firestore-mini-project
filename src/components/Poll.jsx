import { useState, useEffect } from "react";
import {
    collection,
    getDocs,
    doc,
    updateDoc,
    addDoc,
} from "firebase/firestore";
import { db } from "../../firebase";

export default function Poll() {
    const question = "What is your favorite color?";

    const [responses, setResponses] = useState([]);
    const [newResponse, setNewResponse] = useState("");

    useEffect(() => {
        const fetchResponses = async () => {
            try {
                const snapshot = await getDocs(collection(db, "responses"));
                const data = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));

                data.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
                setResponses(data);
            } catch (error) {
                console.error("Failed to fetch response: ", error);
            }
        };
        fetchResponses();
    }, []);

    async function handleClick() {
        try {
            const docRef = await addDoc(collection(db, "responses"), {
                text: newResponse,
                upvotes: 0,
            });
            setResponses((prev) =>
                [
                    ...prev,
                    { id: docRef.id, text: newResponse, upvotes: 0 },
                ].sort((a, b) => b.upvotes - a.upvotes),
            );
            setNewResponse("");
        } catch (error) {
            console.error("Error creating doc: ", error);
        }
    }

    async function handleUpvote(id, current) {
        try {
            await updateDoc(doc(db, "responses", id), {
                upvotes: current + 1,
            });

            setResponses((prev) =>
                prev
                    .map((item) =>
                        item.id === id
                            ? { ...item, upvotes: current + 1 }
                            : item,
                    )
                    .sort((a, b) => b.upvotes - a.upvotes),
            );
        } catch (error) {
            console.error("Error updating vote: ", error);
        }
    }

    return (
        <>
            <h2>{question}</h2>
            <div>
                <h4>Previous answers:</h4>
                <ul>
                    {responses.map((response) => (
                        <li key={response.id}>
                            {response.text}
                            <button
                                onClick={() =>
                                    handleUpvote(response.id, response.upvotes)
                                }
                            >
                                {response.upvotes}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <h3>Add new response:</h3>
                <input
                    type="text"
                    value={newResponse}
                    onChange={(e) => setNewResponse(e.target.value)}
                />
                <button onClick={handleClick}>Submit new response</button>
            </div>
        </>
    );
}
