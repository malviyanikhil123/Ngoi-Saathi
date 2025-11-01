// Importing React to create the component and use JSX
import React from "react";
// Importing custom CSS files for global fonts and specific styling for the About Page
import "../CSS/Font.css"; // Global font styles
import "../CSS/AboutPage.css"; // Specific styling for the About Page

// Importing images that will be used in the About Page
import Header_Image from "../assets/Image/AboutUsPageImage/Header_Image.png"; // Header image for the About Page
import worldwide from "../assets/Image/AboutUsPageImage/symbols/icon1.png"; // Icon representing worldwide impact
import trusted from "../assets/Image/AboutUsPageImage/symbols/icon2.png"; // Icon representing trust
import timeline from "../assets/Image/AboutUsPageImage/symbols/icon3.png"; // Icon for timeline section
import social from "../assets/Image/AboutUsPageImage/image.png"; // Image related to social media or community

// Importing NavLink component from react-router-dom to enable navigation between pages without page reload
import { NavLink } from "react-router-dom"; // NavLink allows navigation to other routes without reloading the page

// Defining the AboutPage component
function AboutPage() {
  // Component function to render the About Page content
  return (
    <div className="w-[98.9vw] bg-[#f9effd]">
      {" "}
      {/* Main container with width 98.9% of the viewport width and a light purple background */}
      {/* Header Section */}
      <div className="block">
        <div className="AboutPageHeader">
          <div className="w-full h-[489px] px-24 py-28 flex-col justify-start items-start gap-20 inline-flex">
            {/* Main content within the header */}
            <div className="h-[265px] flex-col justify-start items-start gap-8 flex mt-5">
              {/* Subsection for header title and description */}
              <div className="self-stretch h-[185px] flex-col justify-start items-start gap flex">
                <div className="justify-start items-center inline-flex"></div>

                {/* Title and paragraph section */}
                <div className="flex flex-col justify-center items-center gap-6 w-full">
                  {/* Title Section */}
                  <div className="w-[768px] text-black text-[56px] font-bold leading-[67.20px] quintessential-regular">
                    Empowering NGOs <div className="span">Worldwide</div>
                  </div>

                  {/* Image Section */}
                  <img src={worldwide} alt="Worldwide Icon" className="w-20 h-20 -mt-20" />

                  {/* Paragraph Section */}
                  <div className="text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl w-[51vw]">
                    <p className="first-letter:text-4xl">
                      Non-Governmental Organizations (NGOs) play a vital role in addressing
                      global challenges, from poverty alleviation and education to environmental
                      conservation and human rights advocacy. Empowering these organizations is
                      essential to amplify their impact and ensure sustainable development
                      worldwide.
                    </p>
                  </div>
                </div>

              </div>
              {/* Button and action area */}
              <div className="justify-start items-start gap-4 mt-44 inline-flex">
                {/* Uncommented 'Learn More' button for potential future use */}
                {/* 
          <div className="px-6 py-3 bg-black border border-black justify-center items-center gap-2 flex">
            <div className="text-white text-base font-normal leading-normal">Learn More</div>
          </div> 
          */}

                {/* Read More button */}
                <div className="im-fell-great-primer-sc-regula">
                  <button className="group/button relative inline-flex items-center justify-center overflow-hidden rounded-md backdrop-blur-lg px-6 py-2 text-base font-semibold transition-all duration-300 ease-in-out hover:scale-110 hover:shadow-xl hover:shadow-gray-600/50 border im-fell-great-primer-sc-regular button_color">
                    {/* Button navigates to the NGO List Page */}
                    <NavLink
                      to={"/NGOListPage"} // Navigates to the NGO List page
                      onClick={() => {
                        window.scrollTo(0, 0); // Scrolls to the top of the page when navigating
                      }}
                    >
                      <span className="text-lg">Read More</span>
                    </NavLink>
                    <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
                      {/* Decorative effect on button hover */}
                      <div className="relative h-full w-10 bg-white/20"></div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* Header image positioned at the top-right */}
          <div className="absolute right-24 top-24">
            <img src={Header_Image} alt="" />{" "}
            {/* Image positioned on the right side of the header */}
          </div>
        </div>
      </div>
      {/* About */}
      <div className="About">
        {/* Container for the About section */}
        <div className="w-full h-[864px] px-16 py-28 flex-col justify-start items-start gap-20 inline-flex">
          {/* Content section for About */}
          <div className="self-stretch justify-start items-center gap-20 inline-flex">
            {/* Left section containing text and description */}
            <div className="grow shrink basis-0 flex-col justify-start items-start gap-8 inline-flex">
              {/* Container for the text content */}
              <div className="self-stretch h-[396px] flex-col justify-start items-start gap-4 flex">
                {/* Section for the title and text */}
                <div className="self-stretch h-[356px] flex-col justify-start items-start gap-6 flex -mt-14">
                  {/* Title section */}
                  <div className="block">
                    <div className="self-stretch text-black text-5xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      Your Trusted Partner in Social Impact
                    </div>
                  </div>
                  <div className="block">
                    <div>
                      {/* Image accompanying the title */}
                      <img src={trusted} alt="" className="size-20 ml-40 -mt-20 " />
                    </div>
                  </div>
                  {/* Description text under the title */}
                  <div className="block">
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      {/* Empowering NGOs, Amplifying Impact text */}
                      <p className="mb-4 text-2xl first-letter:text-4xl w-[51vw] underline">
                        Empowering NGOs, Amplifying Impact
                      </p>
                      {/* Paragraph describing NGO Sathi's mission */}
                      <p className="mb-3">
                        At NGO Sathi, we connect resources, ideas, and people to
                        create lasting change. Founded by passionate
                        changemakers, we empower NGOs to tackle{" "}
                        <span className="italic">
                          social, economic, and environmental challenges through
                          strategic guidance, collaboration, and technology.
                        </span>
                      </p>
                      {/* Additional paragraph about NGO Sathi's services */}
                      <p className="mb-3">
                        Whether you're an NGO aiming to scale, a volunteer
                        looking to contribute, or a donor supporting meaningful
                        causes, NGO Sathi is your partner for impactful
                        solutions.
                      </p>
                      {/* Call-to-action to join NGO Sathi */}
                      <p className="mt-5">
                        Join hands with us to create a{" "}
                        <span className="underline">sustainable</span> ,{" "}
                        <span className="underline">equitable </span>
                        <span>future—because every action matters.</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="block">
              {/* Image section on the right */}
              <img className="grow shrink basis-0 h-[640px] mt-8" src={social} />
            </div>
          </div>
        </div>
      </div>
      {/* Timeline */}
      <div className="Timeline">
        {/* Container for the timeline section */}
        <div className="w-full h-[1450px] px-16 py-28 flex-col justify-start items-center gap-20 inline-flex">
          {/* Header section */}
          <div className="self-stretch justify-start items-start gap-4 inline-flex">
            {/* Title and description container */}
            <div className="w-[576px] flex-col justify-center items-start gap-8 inline-flex">
              {/* Title and image section */}
              <div className="self-stretch h-44 flex-col justify-start items-start gap-4 flex">
                {/* Header text */}
                <div className="self-stretch h-[136px] flex-col justify-start items-start gap-6 flex">
                  <div className="block">
                    <div className="self-stretch text-black text-5xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      NGO Sathi Timeline
                    </div>
                  </div>
                  {/* Timeline image */}
                  <div className="block">
                    <img
                      src={timeline} // Image source for the timeline
                      alt=""
                      className="size-20 ml-[480px] -mt-24"
                    />
                  </div>
                  {/* Description text */}
                  <div className="block">
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      <p className="mb-4 first-letter:text-4xl">
                        Explore the history and milestones of NGO Sathi through
                        our interactive timeline.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Vertical timeline line and event containers */}
            <div className="grow shrink basis-0 flex-col justify-start items-start inline-flex">
              {/* Vertical connector line */}
              <div className="self-stretch justify-start items-start gap-4 inline-flex">
                <div className="w-32 self-stretch flex-col justify-start items-center gap-2.5 inline-flex">
                  <div className="grow shrink basis-0 flex-col justify-start items-center gap-2 flex">
                    <div className="w-[3px] h-6 bg-black border border-black" />
                    <div className="w-[15px] h-[15px] bg-black rounded-full" />
                    <div className="w-[3px] grow shrink basis-0 bg-black border border-black" />
                  </div>
                </div>
                {/* Event content container */}
                <div className="grow shrink basis-0 py-4 flex-col justify-start items-start gap-4 inline-flex">
                  {/* Event section */}
                  <div className="block">
                    <div className="self-stretch h-[190px] flex-col justify-start items-start gap-8 flex">
                      {/* Event date and title */}
                      <div className="self-stretch h-[106px] flex-col justify-start items-start gap-4 flex">
                        <div className="text-black font-semibold text-4xl leading-normal tulpen-one-regular tracking-wider">
                          15/09/2024
                        </div>
                        <div className="self-stretch text-black text-4xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular -mt-4">
                          Inception of NGO Sathi
                        </div>
                      </div>

                      {/* Event description */}
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty -mt-6">
                        The vision for NGO Sathi was conceived, aiming to connect
                        NGOs with resources, volunteers, and donors to maximize
                        their impact.
                      </div>
                      {/* Placeholder for additional content */}
                      <div className="justify-start items-center gap-6 inline-flex"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="self-stretch justify-start items-start gap-4 inline-flex">
                {/* Vertical timeline container for a single event */}
                <div className="w-32 self-stretch flex-col justify-start items-center gap-2.5 inline-flex">
                  {/* Vertical line and dot for the timeline */}
                  <div className="grow shrink basis-0 flex-col justify-start items-center gap-2 flex">
                    <div className="w-[3px] h-[42px] bg-black border border-black" />
                    <div className="w-[15px] h-[15px] bg-black rounded-full" />
                    <div className="w-[3px] grow shrink basis-0 bg-black border border-black" />
                  </div>
                </div>

                {/* Content for the event */}
                <div className="grow shrink basis-0 py-4 flex-col justify-start items-start gap-4 inline-flex">
                  {/* Event details */}
                  <div className="block">
                    <div className="self-stretch h-[212px] flex-col justify-start items-start gap-8 flex">
                      {/* Event date and title */}
                      <div className="self-stretch h-[106px] flex-col justify-start items-start gap-4 flex">
                        <div className="text-black font-semibold text-4xl leading-normal tulpen-one-regular tracking-wider">
                          24/09/2024
                        </div>
                        <div className="self-stretch text-black text-4xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular -mt-4">
                          Team Formation
                        </div>
                      </div>

                      {/* Event description */}
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty -mt-1">
                        The NGO Sathi team— Vishesh Bajaj, Nikhil Malviya, Sourbh
                        Panwar, and Hritik Harsh—joined forces to bring the vision
                        to life.
                      </div>

                      {/* Placeholder for any additional content */}
                      <div className="justify-start items-center gap-6 inline-flex"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Another event section */}
              <div className="self-stretch justify-start items-start gap-4 inline-flex">
                <div className="w-32 self-stretch flex-col justify-start items-center gap-2.5 inline-flex">
                  <div className="grow shrink basis-0 flex-col justify-start items-center gap-2 flex">
                    <div className="w-[3px] h-[42px] bg-black border border-black" />
                    <div className="w-[15px] h-[15px] bg-black rounded-full" />
                    <div className="w-[3px] grow shrink basis-0 bg-black border border-black" />
                  </div>
                </div>

                {/* Content for the event */}
                <div className="grow shrink basis-0 pt-4 flex-col justify-start items-start gap-4 inline-flex">
                  <div className="block">
                    <div className="self-stretch h-[272px] flex-col justify-start items-start gap-8 flex">
                      {/* Event date and title */}
                      <div className="self-stretch h-[106px] flex-col justify-start items-start gap-4 flex">
                        <div className="text-black font-semibold text-4xl leading-normal tulpen-one-regular tracking-wider">
                          01/10/2024
                        </div>
                        <div className="self-stretch text-black text-4xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular -mt-4">
                          Planning and Designing
                        </div>
                      </div>

                      {/* Event description */}
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty -mt-1">
                        Detailed planning and user-centric design strategies were
                        implemented to ensure an intuitive and visually appealing
                        platform.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Another event section */}
              <div className="self-stretch justify-start items-start gap-4 inline-flex">
                <div className="w-32 self-stretch flex-col justify-start items-center gap-2.5 inline-flex">
                  <div className="grow shrink basis-0 flex-col justify-start items-center gap-2 flex">
                    <div className="w-[3px] h-[42px] bg-black border border-black" />
                    <div className="w-[15px] h-[15px] bg-black rounded-full" />
                    <div className="w-[3px] grow shrink basis-0 bg-black border border-black" />
                  </div>
                </div>

                {/* Content for the event */}
                <div className="grow shrink basis-0 pt-4 flex-col justify-start items-start gap-4 inline-flex">
                  <div className="block">
                    <div className="self-stretch h-[272px] flex-col justify-start items-start gap-8 flex">
                      {/* Event date and title */}
                      <div className="self-stretch h-[106px] flex-col justify-start items-start gap-4 flex">
                        <div className="text-black font-semibold text-4xl leading-normal tulpen-one-regular tracking-wider">
                          07/10/2024
                        </div>
                        <div className="self-stretch text-black text-4xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular -mt-4">
                          Development Begins
                        </div>
                      </div>

                      {/* Event description */}
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty -mt-1">
                        The website development kicked off with modern tools and
                        technologies like React, Tailwind CSS, Node.js, and
                        MongoDB.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="self-stretch justify-start items-start gap-4 inline-flex">
                {/* Left-side connector line with circle */}
                <div className="w-32 self-stretch flex-col justify-start items-center gap-2.5 inline-flex">
                  <div className="grow shrink basis-0 flex-col justify-start items-center gap-2 flex">
                    <div className="w-[3px] h-[42px] bg-black border border-black" />
                    <div className="w-[15px] h-[15px] bg-black rounded-full" />
                    <div className="w-[3px] grow shrink basis-0 bg-black border border-black" />
                  </div>
                </div>
                {/* Right side: Content block for the specific date and task */}
                <div className="grow shrink basis-0 pt-4 flex-col justify-start items-start gap-4 inline-flex">
                  <div className="block">
                    <div className="self-stretch h-[272px] flex-col justify-start items-start gap-8 flex">
                      {/* Date and task header */}
                      <div className="self-stretch h-[106px] flex-col justify-start items-start gap-4 flex">
                        {/* Date for the specific task */}
                        <div className="text-black font-semibold text-4xl leading-normal tulpen-one-regular tracking-wider">
                          15/02/2025
                        </div>

                        {/* Task Title */}
                        <div className="self-stretch text-black text-4xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular -mt-4">
                          Pre-Launch Preparation
                        </div>
                      </div>

                      {/* Task description */}
                      <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty -mt-1">
                        Final optimizations, quality checks, and deployment tasks
                        are in progress as we prepare for the big launch.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Team Section */}
      <div className="Team">
        {/* Container for the team section */}
        <div className="w-full h-[1700px] px-16 py-28 flex-col justify-start items-center gap-40 inline-flex">
          {/* Header for the team section */}
          <div className="h-[149px] flex-col justify-start items-center gap-4 flex">
            <div className="block">
              <div className="self-stretch h-[109px] flex-col justify-start items-center gap-6 flex">
                {/* Section Title: "Our Team" */}
                <div className="self-stretch text-black text-5xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular ml-52">
                  Our Team
                </div>
                {/* Section Description */}
                <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-3xl text-pretty underline">
                  <p className="mb-4 first-letter:text-4xl">
                    Meet the dedicated individuals behind NGO Sathi.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Grid layout for team member cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 -mt-12">
            {/* Card 1: Team Member 1 */}
            <div className="flex flex-col items-center gap-6">
              {/* Team Member Image */}
              <div className="block">
                <img
                  className="w-full h-[395px]"
                  src="https://via.placeholder.com/405x395"
                  alt=""
                />
              </div>
              {/* Team Member Info */}
              <div className="block">
                <div className="flex flex-col items-center gap-4">
                  {/* Team Member Name */}
                  <div className="text-center">
                    <div className="self-stretch text-black text-3xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      Nikhil Malviya
                    </div>
                    {/* Team Member Role */}
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      Co-Founder
                    </div>
                  </div>
                  {/* Team Member Bio */}
                  <p className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-xl text-center">
                    A visionary leader with a passion for driving social change,
                    Nikhil excels in strategic planning and community development.
                    His dedication ensures that NGO Sathi reaches new heights in
                    empowering organizations worldwide.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2: Team Member 2 */}
            <div className="flex flex-col items-center gap-6">
              {/* Team Member Image */}
              <div className="block">
                <img
                  className="w-full h-[395px]"
                  src="https://via.placeholder.com/405x395"
                  alt=""
                />
              </div>
              {/* Team Member Info */}
              <div className="block">
                <div className="flex flex-col items-center gap-4">
                  {/* Team Member Name */}
                  <div className="text-center">
                    <div className="self-stretch text-black text-3xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      Vishesh Bajaj
                    </div>
                    {/* Team Member Role */}
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      Co-Founder
                    </div>
                  </div>
                  {/* Team Member Bio */}
                  <p className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-xl text-center">
                    A visionary technologist, Vishesh Bajaj has been instrumental
                    in building NGO Sathi from the ground up, focusing on seamless
                    web development and user-centric design. His innovative
                    approach drives the platform's mission to empower NGOs and
                    foster global social impact.
                  </p>
                </div>
              </div>
            </div>
            {/* Card 3: Team Member 3 */}
            <div className="flex flex-col items-center gap-6">
              {/* Team Member Image */}
              <div className="block">
                <img
                  className="w-full h-[395px]"
                  src="https://via.placeholder.com/405x395"
                  alt="David Johnson"
                />
              </div>
              {/* Team Member Info */}
              <div className="block">
                <div className="flex flex-col items-center gap-4">
                  {/* Team Member Name */}
                  <div className="text-center">
                    <div className="self-stretch text-black text-3xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      Sourbh Panwar
                    </div>
                    {/* Team Member Role */}
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      Co-Founder
                    </div>
                  </div>
                  {/* Team Member Bio */}
                  <p className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-xl text-center">
                    A detail-oriented problem solver, Sourbh specializes in
                    operational excellence and project management. His unwavering
                    commitment strengthens the foundation of NGO Sathi’s
                    initiatives.
                  </p>
                </div>
              </div>
            </div>
            {/* Card 4: Team Member 4 */}
            <div className="flex flex-col items-center gap-6">
              {/* Team Member Image */}
              <div className="block">
                <img
                  className="w-full h-[395px]"
                  src="https://via.placeholder.com/405x395"
                  alt="Emily Davis"
                />
              </div>
              {/* Team Member Info */}
              <div className="block">
                <div className="flex flex-col items-center gap-4">
                  {/* Team Member Name */}
                  <div className="text-center">
                    <div className="self-stretch text-black text-3xl font-bold leading-[57.60px] im-fell-great-primer-sc-regular">
                      Hritik Harsh
                    </div>
                    {/* Team Member Role */}
                    <div className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-2xl text-pretty">
                      Co-Founder
                    </div>
                  </div>
                  {/* Team Member Bio */}
                  <p className="self-stretch text-black leading-[27px] im-fell-great-primer-sc-regular text-xl text-center">
                    An advocate for equity and inclusion, Hritik focuses on
                    building meaningful connections within communities. His
                    empathetic leadership inspires the team to make a lasting
                    difference.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;