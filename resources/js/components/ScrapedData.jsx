// resources/js/components/ScrapedData.js
import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import Layout from "./Layout";

export default function ScrapedData() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scraping, setScraping] = useState(false);
    const [urls, setUrls] = useState([""]);

    useEffect(() => {
        fetchScrapedData();
    }, []);

    const fetchScrapedData = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("/api/scraped-data", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error("Error fetching scraped data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleScrape = async () => {
        setScraping(true);
        try {
            const token = localStorage.getItem("token");
            const validUrls = urls.filter((url) => url.trim() !== "");

            await fetch("/api/scrape-competitors", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ urls: validUrls }),
            });

            setTimeout(() => {
                fetchScrapedData();
                setScraping(false);
                setUrls([""]);
            }, 2000);
        } catch (error) {
            console.error("Error starting scrape:", error);
            setScraping(false);
        }
    };

    const addUrlField = () => {
        setUrls([...urls, ""]);
    };

    const updateUrl = (index, value) => {
        const newUrls = [...urls];
        newUrls[index] = value;
        setUrls(newUrls);
    };

    const removeUrlField = (index) => {
        const newUrls = urls.filter((_, i) => i !== index);
        setUrls(newUrls);
    };

  // resources/js/components/ScrapedData.jsx - Updated export function
const exportToCSV = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/export-scraped-data', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Export failed');
        }

        if (!data.success) {
            throw new Error(data.message || 'Export failed');
        }

        // Show success message
        alert(`Export successful! ${data.records_exported} records exported.`);

        // Create download link
        if (data.download_url) {
            const link = document.createElement('a');
            link.href = data.download_url;
            link.download = `scraped-data-${new Date().toISOString().split('T')[0]}.csv`;
            link.style.display = 'none';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert('Export completed but download URL not provided.');
        }

    } catch (error) {
        console.error('Export error:', error);
        
        // Show user-friendly error message
        if (error.message.includes('No data found')) {
            alert('No data available for export. Please scrape some data first.');
        } else if (error.message.includes('User company not found')) {
            alert('Company information not found. Please contact administrator.');
        } else if (error.message.includes('permission') || error.message.includes('access')) {
            alert('You do not have permission to export data.');
        } else {
            alert(`Export failed: ${error.message}`);
        }
    }
};

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                    Competitor Data
                </h1>
                <button
                    onClick={exportToCSV}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md text-sm font-medium text-white"
                >
                    Export to CSV
                </button>
            </div>

            {/* Scraping Form */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Scrape Competitor Websites
                </h3>
                <div className="space-y-3">
                    {urls.map((url, index) => (
                        <div key={index} className="flex space-x-2">
                            <input
                                type="url"
                                placeholder="https://example.com"
                                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                value={url}
                                onChange={(e) =>
                                    updateUrl(index, e.target.value)
                                }
                            />
                            {urls.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeUrlField(index)}
                                    className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-sm font-medium text-white"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex space-x-3">
                    <button
                        type="button"
                        onClick={addUrlField}
                        className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md text-sm font-medium text-white"
                    >
                        Add Another URL
                    </button>
                    <button
                        onClick={handleScrape}
                        disabled={
                            scraping || urls.every((url) => url.trim() === "")
                        }
                        className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50"
                    >
                        {scraping ? "Scraping..." : "Start Scraping"}
                    </button>
                </div>
            </div>

            {/* Scraped Data List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                {data.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No scraped data found.</p>
                        <p className="text-sm text-gray-400 mt-1">
                            Use the form above to scrape competitor websites.
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {data.map((item) => (
                            <li key={item.id}>
                                <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-medium text-gray-900">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {item.description}
                                            </p>
                                            <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                                                <span>
                                                    Source: {item.source_url}
                                                </span>
                                                <span>
                                                    Category: {item.category}
                                                </span>
                                                {item.price && (
                                                    <span>
                                                        Price: ${item.price}
                                                    </span>
                                                )}
                                                <span>
                                                    Date:{" "}
                                                    {new Date(
                                                        item.date
                                                    ).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    item.category === "blog"
                                                        ? "bg-blue-100 text-blue-800"
                                                        : item.category ===
                                                          "ecommerce"
                                                        ? "bg-purple-100 text-purple-800"
                                                        : "bg-gray-100 text-gray-800"
                                                }`}
                                            >
                                                {item.category}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Layout>
    );
}
