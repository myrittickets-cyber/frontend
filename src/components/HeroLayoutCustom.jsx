/* eslint-disable react/no-unknown-property */
import React, { useEffect } from 'react';
import './HeroLayoutCustom.css';

const HeroLayoutCustom = ({
    title,
    subtitle,
    description,
    image,
    buttonText,
    buttonLink,
    badge,
    customHtml
}) => {
    useEffect(() => {
        // Only run snow effect if NOT using custom HTML or if we want it global
        // But if customHtml is present, we might just render that. 
        // Let's keep snow effect global for now as it adds to the theme.
        const snowContainer = document.getElementById('snow-container');
        if (!snowContainer) return;

        const snowflakeCount = 35;
        snowContainer.innerHTML = '';

        for (let i = 0; i < snowflakeCount; i++) {
            const flake = document.createElement('div');
            flake.classList.add('snowflake');
            const size = Math.random() * 8 + 8 + 'px';
            flake.style.fontSize = size;
            flake.innerText = '❄';
            flake.style.left = Math.random() * 100 + 'vw';
            flake.style.animationDuration = Math.random() * 3 + 5 + 's';
            flake.style.animationDelay = Math.random() * 5 + 's';
            snowContainer.appendChild(flake);
        }
    }, [customHtml]);

    if (customHtml) {
        return <div dangerouslySetInnerHTML={{ __html: customHtml }} />;
    }

    return (
        <div className="bg-white overflow-x-hidden relative">
            {/* 1. TOP ANNOUNCEMENT BAR (Marquee) */}
            <div className="bg-rmcBlue text-white py-2.5 overflow-hidden relative z-50 shadow-md">
                {/* Gradients to fade edges */}
                <div className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-rmcBlue to-transparent w-8 z-10"></div>
                <div className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-rmcBlue to-transparent w-8 z-10"></div>

                {/* Marquee Content Wrapper */}
                <div className="flex whitespace-nowrap overflow-hidden">
                    <div className="animate-marquee flex items-center gap-8 min-w-full pl-8">
                        {/* Message Group 1 */}
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-fill ph-truck text-rmcOrange text-lg"></i>
                            Door to door delivery starting <span className="text-rmcOrange font-bold text-base">₹100</span>
                        </span>
                        <span className="text-blue-400 opacity-50">•</span>
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-bold ph-calendar-check text-rmcOrange"></i>
                            Book your appointment now
                        </span>
                        <span className="text-blue-400 opacity-50">•</span>
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-fill ph-snowflake text-blue-200"></i>
                            Winter Special Offer
                        </span>
                        <span className="text-blue-400 opacity-50">•</span>

                        {/* DUPLICATE FOR SEAMLESS LOOP */}
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-fill ph-truck text-rmcOrange text-lg"></i>
                            Door to door delivery starting <span className="text-rmcOrange font-bold text-base">₹100</span>
                        </span>
                        <span className="text-blue-400 opacity-50">•</span>
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-bold ph-calendar-check text-rmcOrange"></i>
                            Book your appointment now
                        </span>
                        <span className="text-blue-400 opacity-50">•</span>
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide">
                            <i className="ph-fill ph-snowflake text-blue-200"></i>
                            Winter Special Offer
                        </span>
                    </div>
                </div>
            </div>

            {/* Snow Container */}
            <div id="snow-container" className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-30"></div>

            {/* Main Hero Section */}
            <section className="relative pt-10 pb-24 lg:py-24 z-10 overflow-hidden">

                {/* Background Elements */}
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 -right-20 w-64 h-64 bg-orange-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" style={{ animationDelay: '2000ms' }}></div>

                <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-8 w-full">
                    <div className="flex flex-col md:flex-row gap-12 md:gap-16 items-center">

                        {/* Left Column: Content (Text) */}
                        <div className="w-full md:w-1/2 relative z-20 text-center md:text-left mx-auto md:mx-0">

                            {/* Pill Tag */}
                            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-rmcBlue text-[10px] sm:text-xs font-bold tracking-wide uppercase mb-6 shadow-sm">
                                <i className="ph-fill ph-thermometer-cold text-rmcOrange mr-2 text-base"></i>
                                {badge || "Keep Warm, Stay Safe"}
                            </div>

                            {/* Headline */}
                            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-rmcBlue leading-tight mb-4 lg:mb-6">
                                {title === "Winter Wellness" || !title ? (
                                    <>
                                        Winter Wellness <br className="hidden sm:block" />
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-rmcOrange to-orange-500">
                                            Complete Care
                                        </span>
                                    </>
                                ) : (
                                    title
                                )}
                            </h1>

                            {/* Subheadline */}
                            <p className="text-base sm:text-lg text-gray-600 mb-8 leading-relaxed max-w-md mx-auto lg:mx-0">
                                {subtitle || "Don't let the weather compromise your health. Get rapid diagnostics and pharmacy delivery at your doorstep."}
                            </p>

                            {/* Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                                {/* Packages Link */}
                                <a href={buttonLink || "/packages"} className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-4 text-sm sm:text-base font-bold text-white bg-rmcOrange rounded-xl hover:bg-orange-600 transition-all duration-300 shadow-lg shadow-orange-500/20 active:scale-95">
                                    {buttonText || "Explore Packages"}
                                    <i className="ph-bold ph-package ml-2"></i>
                                </a>

                                {/* Tests Link */}
                                <a href="/tests" className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-4 text-sm sm:text-base font-bold text-rmcBlue bg-white border-2 border-rmcBlue/20 rounded-xl hover:border-rmcBlue hover:bg-blue-50 transition-all duration-200 active:scale-95">
                                    Individually Test
                                    <i className="ph-bold ph-flask ml-2"></i>
                                </a>
                            </div>
                        </div>

                        {/* Right Column: Image & Floating Card */}
                        <div className="w-full md:w-1/2 relative max-w-md md:max-w-none mx-auto mt-8 md:mt-0 pb-10 md:pb-0 z-20">

                            {/* Main Hero Image Frame */}
                            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-[4px] lg:border-[6px] border-white ring-1 ring-gray-100 bg-white">
                                <img src={image || "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                                    alt="RMC Delivery"
                                    className="w-full h-auto object-cover aspect-[4/3] lg:aspect-auto" />

                                <div className="absolute inset-0 bg-gradient-to-t from-rmcBlue/40 via-transparent to-transparent pointer-events-none"></div>
                            </div>

                            {/* Floating Card UI */}
                            <div className="absolute 
                                        bottom-[-20px] left-1/2 -translate-x-1/2 w-[90%]
                                        lg:bottom-8 lg:left-[-40px] lg:translate-x-0 lg:w-72 
                                        bg-white rounded-2xl shadow-[0_15px_40px_rgba(14,58,138,0.2)] 
                                        animate-float border border-blue-50 z-30">

                                {/* Card Header */}
                                <div className="bg-gradient-to-r from-rmcBlue to-blue-800 p-4 rounded-t-2xl text-white relative overflow-hidden flex justify-between items-center">
                                    <i className="ph-fill ph-snowflake absolute -right-2 -top-2 text-5xl text-white opacity-10 animate-spin-slow"></i>

                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-orange-200">Winter Deal</p>
                                        <h3 className="text-xl font-bold">
                                            <span className="text-xs font-normal opacity-90 mr-1">Starting</span>
                                            <span className="text-white text-2xl">₹100</span>
                                        </h3>
                                    </div>
                                    <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                                        <i className="ph-fill ph-moped text-2xl text-orange-400"></i>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-4 space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-rmcBlue font-semibold">
                                            <i className="ph-fill ph-check-circle text-green-500"></i>
                                            Door-to-Door
                                        </div>
                                        <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase">Fast</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-rmcBlue font-semibold">
                                            <i className="ph-fill ph-check-circle text-green-500"></i>
                                            Sample Collect
                                        </div>
                                        <span className="bg-orange-100 text-rmcOrange text-[10px] px-2 py-0.5 rounded font-bold uppercase">Safe</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
};

export default HeroLayoutCustom;
