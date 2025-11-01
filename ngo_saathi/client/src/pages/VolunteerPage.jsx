import React from 'react'
import Navbar from '../components/Navbar'

function VolunteerPage() {

    return (
        <div className='w-[98.9vw] bg-[#f9effd]'>
            {/* Black Overlay - Darkens the background for visual effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-black opacity-80"></div>

            {/* Header Section - Display the main heading and subheading */}
            <div className='VolunteerHeader'>
                <div className="w-full h-[8px] px-16 py-44 flex-col justify-start items-start gap-20 inline-flex">
                    <div className="self-stretch justify-start items-start gap-20 inline-flex">
                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                            {/* Main Heading */}
                            <div className="self-stretch text-black text-[56px] font-bold leading-[67.20px] quintessential-regular">Make a Difference</div>
                        </div>
                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
                            {/* Subheading */}
                            <div className="self-stretch text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular">Discover meaningful opportunities to volunteer with NGOs and create a positive impact in your community.</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature Section - Describes the features of the volunteer page */}
            <div className='VolunteerFeature'>
                <div className="w-full h-[894px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">
                    <div className="h-[234px] flex-col justify-start items-start gap-4 flex">
                        <div className="self-stretch h-[194px] flex-col justify-start items-start gap-6 flex">
                            {/* Title and Description of Volunteer Features */}
                            <div className="self-stretch text-black text-5xl font-bold leading-[57.60px]  quintessential-regular">Find the Perfect Volunteer Opportunity</div>
                            <div className="self-stretch text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular">Browse through a wide range of volunteer opportunities and find the one that matches your interests and availability.</div>
                        </div>
                    </div>
                    {/* Feature List */}
                    <div className="self-stretch h-[228px] flex-col justify-start items-start gap-16 flex">
                        <div className="self-stretch justify-start items-start gap-12 inline-flex">
                            {/* Create Volunteer Profile */}
                            <div className="grow shrink basis-0 flex-col justify-start items-start gap-6 inline-flex">
                                <div className="w-12 h-12 relative" />
                                <div className="self-stretch text-black text-[32px] font-bold leading-[41.60px] im-fell-great-primer-sc-regular">Create Your Volunteer Profile</div>
                                <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Easily create a personalized volunteer profile to showcase your skills and experience.</div>
                            </div>
                            {/* Track Volunteer Hours */}
                            <div className="grow shrink basis-0 flex-col justify-start items-start gap-6 inline-flex">
                                <div className="w-12 h-12 relative" />
                                <div className="self-stretch text-black text-[32px] font-bold leading-[41.60px] im-fell-great-primer-sc-regular">Track Your Volunteer Hours</div>
                                <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Effortlessly keep track of your volunteer hours and contributions to make a meaningful impact.</div>
                            </div>
                            {/* Stay Engaged */}
                            <div className="grow shrink basis-0 flex-col justify-start items-start gap-6 inline-flex">
                                <div className="w-12 h-12 relative" />
                                <div className="self-stretch text-black text-[32px] font-bold leading-[41.60px] im-fell-great-primer-sc-regular">Stay Engaged and Informed</div>
                                <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Receive updates, news, and inspiring stories from the NGOs you support.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature List Section 1 - Highlights opportunities and easy application */}
            <div className='VolunteerFeatureListSection1'>
                <div className="w-full h-[864px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">
                    <div className="self-stretch justify-start items-center gap-20 inline-flex">
                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
                            <div className="self-stretch h-[201px] flex-col justify-start items-start gap-6 flex">
                                {/* Title and Description for Finding and Applying for Volunteer Opportunities */}
                                <div className="self-stretch text-black text-[40px] font-bold leading-[48px] quintessential-regular">Browse and Apply for Volunteer Opportunities on NGO Sathi</div>
                                <div className="self-stretch text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular">NGO Sathi provides a user-friendly platform for finding and applying for volunteer opportunities. With our robust search and filter functionalities, you can easily discover NGOs that align with your interests and availability.</div>
                            </div>
                            {/* Find and Apply Sections */}
                            <div className="self-stretch h-[132px] flex-col justify-start items-start gap-4 flex">
                                <div className="self-stretch py-2 justify-start items-start gap-6 inline-flex">
                                    {/* Find Opportunities */}
                                    <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                                        <div className="self-stretch text-black text-xl font-bold leading-7 im-fell-great-primer-sc-regular">Find Opportunities</div>
                                        <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Explore a wide range of volunteer opportunities offered by NGOs across different causes.</div>
                                    </div>
                                    {/* Apply Easily */}
                                    <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                                        <div className="self-stretch text-black text-xl font-bold leading-7 im-fell-great-primer-sc-regular">Apply Easily</div>
                                        <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Submit your application directly through our platform and make a difference today.</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Image for Feature List */}
                        <img className="grow shrink basis-0 h-[640px]" src="https://via.placeholder.com/616x640" />
                    </div>
                </div>
            </div>

            {/* Benefits Section - Explains tracking volunteer hours */}
            <div className='VolunteerBenefits'>
                <div className="w-full h-[864px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">
                    <div className="self-stretch justify-start items-center gap-20 inline-flex">
                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
                            <div className="self-stretch h-[398px] flex-col justify-start items-start gap-8 flex">
                                <div className="self-stretch h-[234px] flex-col justify-start items-start gap-4 flex">
                                    {/* Benefits of Tracking Volunteer Hours */}
                                    <div className="self-stretch h-[194px] flex-col justify-start items-start gap-6 flex">
                                        <div className="self-stretch text-black text-5xl font-bold leading-[57.60px] quintessential-regular">Tracking and Verifying Volunteer Hours</div>
                                        <div className="self-stretch text-black text-lg font-normal leading-[27px] im-fell-great-primer-sc-regular">Learn how to effectively track and verify your volunteer hours for personal or professional use.</div>
                                    </div>
                                </div>
                                <div className="self-stretch h-[132px] flex-col justify-start items-start gap-4 flex">
                                    <div className="self-stretch py-2 justify-start items-start gap-6 inline-flex">
                                        {/* Why Track */}
                                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                                            <div className="self-stretch text-black text-xl font-bold leading-7 im-fell-great-primer-sc-regular">Why Track</div>
                                            <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Understand the importance of tracking your volunteer hours and the benefits it brings.</div>
                                        </div>
                                        {/* Verification Process */}
                                        <div className="grow shrink basis-0 flex-col justify-start items-start gap-4 inline-flex">
                                            <div className="self-stretch text-black text-xl font-bold leading-7 im-fell-great-primer-sc-regular">Verification Process</div>
                                            <div className="self-stretch text-black text-base font-normal leading-normal im-fell-great-primer-sc-regular">Discover how to verify your volunteer hours and ensure their authenticity.</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Image for Benefits Section */}
                        <img className="grow shrink basis-0 h-[640px]" src="https://via.placeholder.com/616x640" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default VolunteerPage
