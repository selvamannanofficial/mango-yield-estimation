import React, { useState } from "react";
import { useLocation } from "react-router-dom";

const Results = () => {
    const location = useLocation();
    const { results } = location.state || {};

    const [showModal, setShowModal] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalContent, setModalContent] = useState("");

    // Calculate total mango yield
    const totalMangoes = results?.reduce((sum, item) => {
        return sum + (item.metadata?.totalMangoes || item.mangoes?.length || 0);
    }, 0) || 0;

    const viewMangoDetails = (filename, mangoes, metadata) => {
        let showBox = false;
        let showRipeness = false;
        let showHealth = false;
        let showConfidence = false;

        for (const mango of mangoes) {
            if (mango.box) showBox = true;
            if (mango.ripeness) showRipeness = true;
            if (mango.health) showHealth = true;
            if (mango.confidence !== undefined) showConfidence = true;
        }

        // Dynamically create table header
        let header = `<tr><th>#</th>`;
        if (showBox) header += `<th>Detection</th>`;
        if (showRipeness) header += `<th>Ripeness</th>`;
        if (showHealth) header += `<th>Health</th>`;
        if (showConfidence) header += `<th>Confidence</th>`;
        header += `</tr>`;

        // Create table rows
        const rows = mangoes.map((mango, i) => {
            let row = `<tr><td>${i + 1}</td>`;
            if (showBox) row += `<td>${mango.box}</td>`;
            if (showRipeness) row += `<td>${mango.ripeness}</td>`;
            if (showHealth) row += `<td>${mango.health}</td>`;
            if (showConfidence) row += `<td>${mango.confidence}</td>`;
            row += `</tr>`;
            return row;
        }).join('');

        const metaInfo = `
            <p><strong>Model Used:</strong> ${metadata.modelUsed || 'N/A'}</p>
            <p><strong>Total Mangoes Detected:</strong> ${metadata.totalMangoes || mangoes.length}</p>
            <p><strong>Timestamp:</strong> ${metadata.timestamp || 'N/A'}</p>
        `;

        const table = `
            <table class="table table-bordered">
                <thead>${header}</thead>
                <tbody>${rows}</tbody>
            </table>
        `;

        setModalTitle(`Results for ${filename}`);
        setModalContent(metaInfo + table);
        setShowModal(true);
    };

    const downloadMangoDetails = (filename, mangoes) => {
        const blob = new Blob([JSON.stringify(mangoes, null, 2)], {
            type: 'application/json',
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}-mango-details.json`;
        link.click();
    };

    return (
        <div className="container mt-5">
            <h2 className="text-center mb-4">Detection Results</h2>

            <div className="row">
                {results?.map((item, index) => (
                    <div className="col-md-4" key={index}>
                        <div className="card mb-4">
                            <img
                                src={item.annotatedImage}
                                alt={`Detected image ${index}`}
                                className="card-img-top"
                                style={{ width: '100%', height: 'auto' }}
                            />
                            <div className="card-body">
                                <h5 className="card-title">Detected Image {index + 1}</h5>
                                <button
                                    className="btn btn-info me-2"
                                    onClick={() => viewMangoDetails(item.filename, item.mangoes, item.metadata)}
                                >
                                    View Results
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => downloadMangoDetails(item.filename, item.mangoes)}
                                >
                                    Download Results
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Estimated Mango Yield */}
            <div className="text-center mt-4">
                <h4>Estimated Mango Yield</h4>
                <p><strong>Total Mangoes Detected Across All Images:</strong> {totalMangoes}</p>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal show fade d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-lg" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{modalTitle}</h5>
                                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div dangerouslySetInnerHTML={{ __html: modalContent }} />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Results;