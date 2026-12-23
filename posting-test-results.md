# Job link test results, 22 December 2026

Tested 144 distinct public URLs on 67 hostnames using the local posting reader. The sample includes listing pages, closed roles, application forms and multiple URLs for the same opening. It does not measure success rates for all active jobs.

The comparison replays captured responses against the prior and updated parsers. Three compressed Amazon responses were fetched again after decoding was fixed. The Lever application link was retested as a posting. The other results use the first captured response. The PTC Workday page loaded once and returned HTTP 429 on a later attempt.

**Auto** means the parser supplied an employer and title for automatic search. **Review** means partial details were available. **Unresolved** includes listing pages, redirects to homepages and pages without enough readable data. The last column shows the UI path tested with simulated API responses. No paid queries ran.

| URL | Prior | Updated | Search path |
| --- | --- | --- | --- |
| <https://www.amazon.jobs/en/jobs/10529525/software-development-engineer-intern-co-op-robotics-2027> | Unresolved | Auto | Automatic |
| <https://jobs.ashbyhq.com/zip/249837b3-106f-4751-a4f2-03a2c5df5faf> | Auto | Auto | Automatic |
| <https://job-boards.greenhouse.io/canonical/jobs/5169621?gh_src=37e8ca2b1us> | Review | Auto | Automatic |
| <https://job-boards.greenhouse.io/canonical/jobs/6707669?gh_src=remoteitjobs.app&source=remoteitjobs.app> | Unresolved | Auto | Automatic |
| <https://jobs.lever.co/Coda/74dd6178-228f-4cd1-b9a3-33ad9e4febeb> | Auto | Auto | Automatic |
| <https://jobs.lever.co/mechanicalorchard/3ee619b5-9916-453c-8ed0-30fcbf75a675> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/secureframe/ab69f040-9b87-4420-9150-edc6e4f54cfb> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/iterable/168956eb-0ff2-492e-b058-adb917685e90/> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://jobs.smartrecruiters.com/Experian/744000168167249-software-engineer-i-contract-> | Auto | Auto | Automatic |
| <https://jobs.smartrecruiters.com/Experian/744000164509430-software-engineer-i-contract-> | Auto | Auto | Automatic |
| <https://jobs.apple.com/en-us/details/200678553-0670/software-engineer-employee-experience-productivity> | Unresolved | Auto | Automatic |
| <https://jobs.apple.com/en-us/details/200677836-0321/software-engineer-java-spring-boot-and-microservices> | Unresolved | Auto | Automatic |
| <https://www.amazon.jobs/en/jobs/10605040/software-engineer-amazon-foundational-security-services-identity> | Unresolved | Closed | Enter company |
| <https://amazon.jobs/en/jobs/10504756/software-engineer-appstar-compass> | Unresolved | Auto | Automatic |
| <https://jobs.sap.com/en/jobs/744000166616299/application-engineering-specialist/> | HTTP 404 | HTTP 404 | Enter company |
| <https://jobs.sap.com/en/jobs/744000154993348/application-ai-engineer/> | HTTP 404 | HTTP 404 | Enter company |
| <https://jobs.boeing.com/en/job/bengaluru/lead-software-application-engineer-java-full-stack/185/103328338720> | HTTP 404 | HTTP 404 | Enter company |
| <https://jobs.boeing.com/en/job/bengaluru/associate-software-engineer-data-analytics/185/104718586256> | Auto | Auto | Automatic |
| <https://qualys.wd5.myworkdayjobs.com/Careers/job/Pune/Software-Engineer_R0005096> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://ptc.wd1.myworkdayjobs.com/en-US/PTC/job/Software-Engineer---Python_JR113284> | Auto | Auto | Automatic |
| <https://careers-gdms.icims.com/jobs/75205/software-engineer-%E2%80%93-entry-level/job?in_iframe=1> | Connection error | Connection error | Enter company |
| <https://careers-gdms.icims.com/jobs/75763/software-engineer/job?branding=live&in_iframe=1> | Connection error | Connection error | Enter company |
| <https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_2001/job/210818649> | Unresolved | Review | Review suggestion |
| <https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/job/210811525/?keyword=Automation+Software+Engineer+I&lastSelectedFacet=POSTING_DATES&location=India&locationId=300000000289360&locationLevel=country&mode=location&selectedPostingDatesFacet=7> | Unresolved | Review | Review suggestion |
| <https://jobs.dayforcehcm.com/en-US/aui/candidateportal/jobs/2523> | Unresolved | Unresolved | Review suggestion |
| <https://jobs.dayforcehcm.com/amphenol/anscandidateportal/jobs/11131> | Unresolved | Unresolved | Review suggestion |
| <https://in.linkedin.com/jobs/view/software-engineer-full-stack-msft-at-linkedin-4503037962> | Auto | Auto | Automatic |
| <https://in.linkedin.com/jobs/view/software-engineer-data-at-linkedin-4501920978> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://www.indeed.com/viewjob?jk=e0815078c9a9312c> | HTTP 401 | HTTP 401 | Enter company |
| <https://www.indeed.com/viewjob?jk=5c1f6cd011f053a0> | HTTP 401 | HTTP 401 | Enter company |
| <https://jobs.gem.com/fabrichealth/am9icG9zdDrQV514eBfexJ9Sn7uGEXAg> | Unresolved | Unresolved | Review suggestion |
| <https://jobs.gem.com/fabrichealth/am9icG9zdDrKZLE0RJZSuwGo6vRt2-eD> | Unresolved | Review | Review suggestion |
| <https://jobs.eu.lever.co/olx/ba62b583-3bf8-4109-bbc9-ce06634d2965> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://jobs.eu.lever.co/prima/6844df06-3745-412e-a71d-da999a4ea927?lever-source=StillOpen> | Auto | Auto | Automatic |
| <https://id1.jobs.personio.de/job/2913175> | Auto | Auto | Automatic |
| <https://revel8.jobs.personio.de/job/2605664> | Auto | Auto | Automatic |
| <https://jobs.disneycareers.com/job/bengaluru/software-engineer/391/100122989760> | Unresolved | Unresolved | Enter company |
| <https://jobs.disneycareers.com/job/seattle/software-engineer-ii/391/96312342176> | Unresolved | Unresolved | Enter company |
| <https://jobs.intuit.com/job/mountain-view/software-engineer-1/27595/102012325536> | Auto | Auto | Automatic |
| <https://jobs.jobvite.com/ookla/job/oE1MAfwL> | Auto | Auto | Automatic |
| <https://jobs.jobvite.com/forescout/job/oOmJAfwd> | Auto | Auto | Automatic |
| <https://apply.workable.com/civica-uk-ltd-1/j/8900527F92/> | Unresolved | Unresolved | Review suggestion |
| <https://cisco.wd5.myworkdayjobs.com/Cisco_Careers/job/Bangalore-India/Software-Engineer_2031354> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://ptc.wd1.myworkdayjobs.com/PTC/job/Dublin-Ireland/Software-Engineer_JR113142> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://visa.wd5.myworkdayjobs.com/en-US/Visa/job/GB---Reading-United-Kingdom/Software-Engineer_REF089422W> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://nvidia.wd5.myworkdayjobs.com/en-US/NVIDIAExternalCareerSite/job/Software-Engineer--Platform-Engineering_JR2031609> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://workday.wd5.myworkdayjobs.com/en-US/Workday/job/USA-CA-Pleasanton/Software-Engineer--Workday-Orchestrate-Platform_JR-0112007-1> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://careers.microsoft.com/v2/global/en/locations/vancouver.html> | Review | Unresolved | Enter company |
| <https://jobs.netflix.com/locations/warsaw> | Unresolved | Unresolved | Enter company |
| <https://jobs.jobvite.com/egnyte/jobs> | Unresolved | Unresolved | Enter company |
| <https://www.google.com/about/careers/applications/jobs/results/137359440260014790-software-engineer?hl=en_US&jlo=en_US&q=research&sort_by=date> | Unresolved | Unresolved | Enter company |
| <https://www.google.com/about/careers/applications/jobs/results/90108472175010502-software-engineer-engineering-productivity?hl=en_US&jlo=en_US&page=87&q=&sort_by=date> | Unresolved | Unresolved | Enter company |
| <https://careers.walmart.com/us/en/jobs/R-2606196> | Review | Auto | Automatic |
| <https://careers.walmart.com/us/en/jobs/R-2663129> | Review | Auto | Automatic |
| <https://jobs.cvshealth.com/us/en/search-results?keywords=software+engineer> | Unresolved | Unresolved | Enter company |
| <https://jobs.cvshealth.com/us/en/job/R1125747/Software-Development-Engineer> | Review | Closed | Enter company |
| <https://careers.airbnb.com/positions/8263303/?gh_jid=8263303> | Review | Auto | Automatic |
| <https://careers.airbnb.com/positions/8495674/> | HTTP 404 | HTTP 404 | Enter company |
| <https://careers.datadoghq.com/all-jobs/> | Unresolved | Unresolved | Enter company |
| <https://openai.com/careers/search/?q=Software+Engineer> | Review | Unresolved | Enter company |
| <https://careers.adobe.com/us/en/search-results?keywords=software+engineer> | Unresolved | Unresolved | Enter company |
| <https://careers.adobe.com/us/en/job/ADOBUSR173715EXTERNALENUS/software-development-engineer-3> | Auto | Closed | Enter company |
| <https://careers.servicenow.com/jobs> | Unresolved | Unresolved | Enter company |
| <https://careers.snap.com/job?id=Q426SWEB2> | Review | Auto | Automatic |
| <https://job-boards.eu.greenhouse.io/plos/jobs/5079753101?gh_src=remotehunt.app> | Unresolved | Auto | Automatic |
| <https://job-boards.eu.greenhouse.io/openenergytransition/jobs/4565451101> | Unresolved | Unresolved | Review suggestion |
| <https://make.recruitee.com/o/backend-engineer-1> | Auto | Auto | Automatic |
| <https://trafilea.recruitee.com/o/senior-staff-product-engineer-core-apis-backend> | HTTP 404 | HTTP 404 | Enter company |
| <https://www.bamboohr.com/careers/engineering-it-team> | Unresolved | Unresolved | Enter company |
| <https://www.bamboohr.com/careers/application?gh_jid=6146376004> | Auto | Auto | Automatic |
| <https://jobs.silkroad.com/Core4ce/Careers/jobs/1447> | Auto | Auto | Automatic |
| <https://jobs.silkroad.com/Core4ce/Careers/jobs/1445> | Unresolved | Unresolved | Enter company |
| <https://informationtechnology.usajobs.gov/job/883691200> | Auto | Auto | Automatic |
| <https://www.usajobs.gov/job/883693300> | Auto | Auto | Automatic |
| <https://builtin.com/job/software-engineer/12494021> | Auto | Closed | Enter company |
| <https://builtin.com/job/software-engineer/13009714> | Auto | Closed | Enter company |
| <https://careers.smartrecruiters.com/WAES/?oga=true> | Unresolved | Unresolved | Enter company |
| <https://careers.mcdonalds.com/software-engineer-i/job/832005991A92678A107CCB8D20FE0BC1> | HTTP 404 | HTTP 404 | Enter company |
| <https://careers.mcdonalds.com/software-engineer-ii/job/78D8D315EABB757B92662A0B4DDC9560> | Auto | Auto | Automatic |
| <https://www.tesla.com/careers/search/job/287805> | HTTP 403 | HTTP 403 | Enter company |
| <https://www.tesla.com/careers/search/job/software-engineer-257871> | HTTP 403 | HTTP 403 | Enter company |
| <https://jobs.workable.com/view/pWx6GMLj6ncohwCVVCdLFp/remote-software-engineer---backend-in-united-states-at-prointegrate> | Auto | Auto | Automatic |
| <https://jobs.workable.com/view/gkFhJvjUUjSwuB77Dmd5uH/junior-backend-software-engineer-%28remote%29-%7C-united-states-in-portland-at-hirehawk> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/claritymovescapital/9f5e19eb-dc33-43ad-a2e5-e176b3f4fe20/> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/arch.co/9fde8d03-9f47-44ac-bd14-53829722c06d/?embed=true> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://jobs.ashbyhq.com/cohere/8f60b8e2-55b9-4258-a4cc-813273161f97> | Auto | Auto | Automatic |
| <https://job-boards.greenhouse.io/pathward/jobs/6275418004> | Unresolved | Auto | Automatic |
| <https://job-boards.greenhouse.io/plos/jobs/5079753101> | Unresolved | Auto | Automatic |
| <https://job-boards.greenhouse.io/arcesiumllc/jobs/5232195007> | Unresolved | Auto | Automatic |
| <https://jobs.apple.com/en-us/details/200677836-1052/software-engineer-java-spring-boot-and-microservices?board=17682> | Unresolved | Auto | Automatic |
| <https://jobs.apple.com/en-us/search?team=sistemas-e-tecnologia-da-informa%25C3%25A7%25C3%25A3o-SFTWR-ISTECH> | Unresolved | Unresolved | Enter company |
| <https://www.amazon.jobs/en/jobs/10621431/senior-software-engineer-tophat> | Auto | Auto | Automatic |
| <https://www.amazon.jobs/pt/jobs/10500089/software-dev-engineer-iii-amz26539-2> | Unresolved | Unresolved | Enter company |
| <https://jobs.lever.co/patchmypc/21f4037e-2b38-4f87-8877-fd4096d36e7f> | Auto | Auto | Automatic |
| <https://jobs.lever.co/patchmypc/21f4037e-2b38-4f87-8877-fd4096d36e7f?lever-source=remotehunt.app> | Auto | Auto | Automatic |
| <https://jobs.smartrecruiters.com/Experian/744000163152844> | Auto | Auto | Automatic |
| <https://jobs.smartrecruiters.com/Experian/744000156266249-software-engineer-ii> | Unresolved | Closed | Review suggestion |
| <https://jobs.gem.com/spotnana/am9icG9zdDrvr_BZZwsxKt_InaHN9vTW> | Unresolved | Review | Review suggestion |
| <https://jobs.gem.com/paces/> | Unresolved | Unresolved | Enter company |
| <https://nanotemper.jobs.personio.de/job/2745313> | HTTP 404 | HTTP 404 | Enter company |
| <https://yatta.jobs.personio.de/job/769057?language=en> | Review | Auto | Automatic |
| <https://jobs.boeing.com/en/job/annapolis-junction/software-engineer-entry-level/185/101956492512> | Auto | Auto | Automatic |
| <https://www.linkedin.com/jobs/view/software-engineer-at-linkedin-4470982992> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://in.linkedin.com/jobs/view/software-engineer-aem-fullstack-gtm-at-linkedin-4499405362> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://job-boards.eu.greenhouse.io/rightmovecareers/jobs/4997188101?gh_src=my.greenhouse.search> | Unresolved | Unresolved | Review suggestion |
| <https://job-boards.eu.greenhouse.io/ably30/jobs/4880791101> | Review | Auto | Automatic |
| <https://builtin.com/job/software-engineer-i-internal-tooling/12950557> | Auto | Auto | Automatic |
| <https://builtin.com/job/software-engineer/12175816> | Auto | Closed | Enter company |
| <https://jobs.workable.com/view/cq1kBMwj5vP7CECSvtSuAD/software-engineer---product-industrialisation-%26-deployment-in-los-angeles-at-verra-space> | Auto | Auto | Automatic |
| <https://jobs.workable.com/view/2CzhvTVrnvEC4dzMNxaaPE/remote-software-engineer---backend-in-united-states-at-weekday-ai> | Auto | Auto | Automatic |
| <https://jobs.lever.co/soum/a3ea2e74-298b-4810-b5c2-a60fb122fe37/apply> | Unresolved | Auto | Automatic |
| <https://jobs.lever.co/trackmind/68ddf6a2-92f7-43c5-8b5a-fdf08833e528> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/takt/43d35703-4904-4a4b-a23a-524bb35c7e64/> | Auto | Auto | Automatic |
| <https://jobs.ashbyhq.com/ozow/ef58475a-4339-4a6e-a626-e80965df6fd8> | Auto | Auto | Automatic |
| <https://job-boards.greenhouse.io/canonical/jobs/6110691> | Unresolved | Auto | Automatic |
| <https://activeminds.applytojob.com/apply/7Nxo8aMBNW/Marketing-Manager> | HTTP 410 | HTTP 410 | Enter company |
| <https://landing.applytojob.com/apply> | Unresolved | Unresolved | Enter company |
| <https://jobs.smartrecruiters.com/nationalvision1/744000167445754> | Auto | Auto | Automatic |
| <https://jobs.smartrecruiters.com/NationalVision1/744000168032999> | Auto | Auto | Automatic |
| <https://jobs.jobvite.com/ashcompanies/> | Unresolved | Unresolved | Enter company |
| <https://jobs.jobvite.com/vail-resorts/job/onL9Zfw0> | Auto | Auto | Automatic |
| <https://www.jobs.nhs.uk/candidate/jobadvert/C9798-2509> | Unresolved | Closed | Enter company |
| <https://beta.jobs.nhs.uk/candidate/jobadvert/C9262-26-0036> | Unresolved | Closed | Enter company |
| <https://careers.ey.com/ey/job/Kuala-Lumpur-Business-Consulting-Energy-Senior-Consultant-Fede-50490/1240484601/> | Auto | Auto | Automatic |
| <https://careers.ey.com/ey/job/Kuala-Lumpur-Business-Consulting-Customer%2C-Experience-Associate-Senior-Associate-Fede-50490/1240484601/> | Auto | Auto | Automatic |
| <https://jobs.spectrum.com/call-center> | Unresolved | Unresolved | Enter company |
| <https://careers.homedepot.com/job/6948494/customer-service-sales-rancho-cordova-ca/> | Auto | Auto | Automatic |
| <https://careers.homedepot.com/job/6954429/customer-service-sales-north-bergen-nj/> | Auto | Auto | Automatic |
| <https://careers.united.com/us/en/c/customer-service-reservations-jobs> | Unresolved | Unresolved | Enter company |
| <https://jobs.scotiabank.com/job/Blainville-Customer-Experience-Associate-%28Canada%29-QC-J7C0M4/608688917/> | Unresolved | Unresolved | Enter company |
| <https://careers.bankofamerica.com/en-us/job-search/united-states/q-customer-service-s-virginia> | Unresolved | Unresolved | Enter company |
| <https://jobs.gusto.com/postings/superior-fence-rail-of-jersey-shore-south-jersey-field-sales-consultant-customer-service-associate-841062a2-284c-4aec-bb17-c95c449fcf94> | HTTP 403 | HTTP 403 | Enter company |
| <https://jobs.gusto.com/boards/salt-honey-market-llc-6f92d78b-0918-4de2-8e86-e1ecc64da6b0> | HTTP 403 | HTTP 403 | Enter company |
| <https://join.com/companies/llsdigital/17038168-junior-sales-associate-m-w-d> | Auto | Auto | Automatic |
| <https://join.com/companies/workmateprocom/16742165-sales-admin-crm> | HTTP 410 | HTTP 410 | Enter company |
| <https://job-boards.greenhouse.io/robinhood/jobs/8430220> | Unresolved | Auto | Automatic |
| <https://job-boards.greenhouse.io/summer_intern_program/jobs/4533281009> | Unresolved | Review | Review suggestion |
| <https://jobs.ashbyhq.com/pharmlogic/645a5c61-d6f1-4915-b045-d4ff68a45d51/> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://jobs.ashbyhq.com/pharmlogic/645a5c61-d6f1-4915-b045-d4ff68a45d51> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://jobs.lever.co/impossiblecloud/e86d42ed-5f78-4ec6-9e70-2b0d63b190a7> | Auto | Auto | Automatic |
| <https://jobs.lever.co/ninjavan/93811788-1087-4100-964f-416dadf472e1> | HTTP 404 | HTTP 404 | Review suggestion |
| <https://gsk.wd5.myworkdayjobs.com/en-US/GSKCareers/job/Internship---Finance-Analyst--Financial-Planning---Forecasting----Feb-Mar-2027-to-Aug-Sept-2027_449240> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://gsk.wd5.myworkdayjobs.com/GSKCareers/job/Malaysia---Petaling-Jaya/Internship---Finance-Analyst--Financial-Planning---Forecasting----Feb-Mar-2027-to-Aug-Sept-2027_449240> | HTTP 429 | HTTP 429 | Review suggestion |
| <https://jobs.lever.co/soum/a3ea2e74-298b-4810-b5c2-a60fb122fe37> | Auto | Auto | Automatic |
