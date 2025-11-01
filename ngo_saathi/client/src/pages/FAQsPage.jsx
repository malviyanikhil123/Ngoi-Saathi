import { React, useState } from "react";
import "../CSS/Font.css";
import Header_Iamge from "../assets/Image/FAQPageIamge/Header_Iamge.png";
import FAQ1 from "../assets/Image/FAQPageIamge/faq1.png";
import FAQ2 from "../assets/Image/FAQPageIamge/faq2.png";
import FAQ3 from "../assets/Image/FAQPageIamge/faq3.png";
import FAQquestion from "../Data/FAQquestion";
import { NavLink } from "react-router-dom";

function FAQsPage() {
    const [activeIndex, setActiveIndex] = useState(null); // Track active question index

    // Function to toggle dropdown visibility for FAQ answers
    const handleDropdown = (index) => {
        setActiveIndex(index === activeIndex ? null : index); // Toggle active question
    };

    return (
        <div className="w-[98.9vw] bg-[#f9effd]">
            {/* Header Section */}
            <div className="FAQHeader">
                <div className="w-full h-[462px] mt-16 px-16 py-28 flex-col justify-start items-center gap-20 inline-flex">
                    <div className="h-[238px] flex-col justify-start items-center gap-8 flex absolute top-48 left-10">
                        <div className="self-stretch h-[158px] flex-col justify-start items-center gap-4 flex">
                            <div className="justify-start items-center inline-flex">
                                <div className="text-center text-black text-base font-semibold leading-normal text-[30px] im-fell-great-primer-sc-regular">
                                    "Connecting Hearts, Transforming Lives."
                                </div>
                            </div>
                            <div className="self-stretch h-[118px] flex-col justify-start items-center gap-6 flex">
                                <div className="self-stretch text-center ml-10 text-black text-[56px] font-bold leading-[67.20px] quintessential-regular">
                                    Frequently Asked Questions
                                </div>
                                <div className="self-stretch text-center text-black text-xl font-normal leading-[27px] ml-10 im-fell-great-primer-sc-regular">
                                    Find answers to common questions about NGO Sathi and its
                                    services.
                                </div>
                            </div>
                        </div>
                    </div>
                    <img src={Header_Iamge} alt="" className="ml-[800px]" />
                </div>
                {/* Background image for the header */}
                <div className="">
                    <img src={FAQ1} alt="" className="w-24 absolute top-96 left-[335px]" />
                </div>
            </div>
            {/* FAQ Section */}
            <div className="FAQSection1">
                <div className="w-full h-auto px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">
                    <div className="h-[109px] flex-col justify-start items-start gap-6 flex">
                        <div className="self-stretch text-black text-5xl font-bold leading-[57.60px] quintessential-regular block">
                            FAQs
                        </div>
                        <div className="self-stretch text-black text-2xl leading-[27px] im-fell-great-primer-sc-regular font-bold block">
                            Find answers to commonly asked questions about using the platform.
                        </div>
                        <div className="">
                            {/* Image in FAQ section */}
                            <img src={FAQ2} alt="" className="w-20 absolute top-[690px] left-48 block" />
                        </div>
                    </div>
                    <div className="self-stretch h-[32vw] overflow-y-scroll flex-col justify-start items-start gap-12 flex text-justify mb-10 cursor-pointer block">
                        {/* Mapping over FAQ questions */}
                        {FAQquestion.map((question, index) => (
                            <div key={index} className="self-stretch flex-col justify-start items-start gap-6">
                                <div className=" self-stretch h-px bg-black border border-black" />
                                <div className="self-stretch justify-center items-center gap-10 flex flex-col">
                                    <div
                                        className="w-[900px] mt-4 text-black text-lg font-bold leading-[27px] px-48 im-fell-great-primer-sc-regular text-center"
                                        onClick={() => handleDropdown(index)} // Toggle FAQ answer visibility on click
                                    >
                                        {question.question}
                                    </div>
                                    {activeIndex === index && (
                                        // Display the answer if the question is active
                                        <div className="grow shrink basis-0 text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular">
                                            {question.answer}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="h-[70px] flex-col justify-start items-start gap-6 flex">
                        <div className="self-stretch h-[85px] flex-col justify-start items-center gap-4 flex quintessential-regular">
                            <div className="self-stretch text-black text-[32px] font-bold leading-[41.60px] block">
                                Still have questions?
                            </div>
                            <div className="self-stretch text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular block">
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                            </div>
                            {/* Image in bottom section */}
                            <div className="">
                                <img src={FAQ3} alt="" className="w-16 absolute top-[1450px] left-[330px] block" />
                            </div>
                        </div>
                        <div className="justify-start items-center gap-6 inline-flex block">
                            {/* Contact button */}
                            <NavLink to="/ContactPage#contact-section">
                                <button
                                    class="relative inline-flex h-12 active:scale-95 transistion overflow-hidden rounded-lg p-[1px] focus:outline-none"
                                >
                                    <span
                                        class="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#e7029a_0%,#f472b6_50%,#bd5fff_100%)]"
                                    >
                                    </span>
                                    <span
                                        class="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-lg hover:duration-500  hover:bg-[#9c7edc] px-7 text-lg font-bold text-black backdrop-blur-3xl gap-2 undefined im-fell-great-primer-sc-regular button_color"
                                    >
                                        Contact
                                        <svg
                                            stroke="currentColor"
                                            fill="currentColor"
                                            stroke-width="0"
                                            viewBox="0 0 448 512"
                                            height="1em"
                                            width="1em"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M429.6 92.1c4.9-11.9 2.1-25.6-7-34.7s-22.8-11.9-34.7-7l-352 144c-14.2 5.8-22.2 20.8-19.3 35.8s16.1 25.8 31.4 25.8H224V432c0 15.3 10.8 28.4 25.8 31.4s30-5.1 35.8-19.3l144-352z"
                                            ></path>
                                        </svg>
                                    </span>
                                </button>
                            </NavLink>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FAQsPage;