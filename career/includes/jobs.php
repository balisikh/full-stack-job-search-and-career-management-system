<?php

declare(strict_types=1);

function catalog_jobs(): array
{
    return [
        job_row('web-developer-sky', 'Web Developer', 'Sky', 'London', '£38,000 – £48,000', ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'REST APIs'], 'Join a UK product team delivering Sky web experiences, from campaign pages to account journeys.', 'https://careers.sky.com/jobs'),
        job_row('full-stack-developer-sage', 'Full Stack Developer', 'Sage', 'Newcastle', '£45,000 – £58,000', ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'SQL', 'MySQL', 'Git', 'REST APIs'], 'Build Sage cloud accounting products with a TypeScript stack used by UK small businesses.', 'https://www.sage.com/en-gb/company/careers/'),
        job_row('junior-developer-capgemini', 'Junior Developer', 'Capgemini', 'Manchester', '£26,000 – £32,000', ['HTML', 'CSS', 'JavaScript', 'SQL', 'Git'], 'Start a UK consulting career shipping web software for public and private sector clients.', 'https://www.capgemini.com/gb-en/careers/join-capgemini/job-search/'),
        job_row('web-designer-guardian', 'Web Designer', 'The Guardian', 'London', '£36,000 – £45,000', ['HTML', 'CSS', 'JavaScript', 'Figma'], 'Shape how Guardian journalism looks and reads on the web.', 'https://workwithus.theguardian.com/'),
        job_row('junior-web-developer-nhs', 'Junior Web Developer', 'NHS England', 'Leeds', '£28,000 – £34,000', ['HTML', 'CSS', 'JavaScript', 'Git'], 'Help maintain trusted public health websites used across the UK.', 'https://www.england.nhs.uk/about/working-for/'),
        job_row('software-tester-bt', 'Software Tester', 'BT', 'Birmingham', '£32,000 – £40,000', ['HTML', 'CSS', 'JavaScript', 'Testing'], 'Test BT customer web journeys so broadband and account changes ship safely.', 'https://jobs.bt.com/'),
        job_row('software-developer-trainline', 'Software Developer', 'Trainline', 'London', '£50,000 – £65,000', ['HTML', 'CSS', 'JavaScript', 'Git', 'REST APIs'], 'Develop Trainline web platform for searching, booking, and managing rail tickets.', 'https://www.trainlinegroup.com/careers/jobs/'),
        job_row('software-engineer-wise', 'Software Engineer', 'Wise', 'London', '£60,000 – £80,000', ['JavaScript', 'TypeScript', 'React', 'SQL', 'Git'], 'Engineer Wise international money web product with a focus on correctness and scale.', 'https://wise.jobs/'),
        job_row('frontend-developer-autotrader', 'Frontend Developer', 'Auto Trader', 'Manchester', '£45,000 – £58,000', ['HTML', 'CSS', 'JavaScript', 'React', 'Git'], 'Create Auto Trader car-buying frontend used by millions of UK visitors.', 'https://careers.autotrader.co.uk/'),
        job_row('junior-frontend-developer-rightmove', 'Junior Frontend Developer', 'Rightmove', 'London', '£30,000 – £38,000', ['HTML', 'CSS', 'JavaScript', 'React'], 'Grow as a frontend developer on Rightmove property search website.', 'https://www.rightmove.co.uk/careers/'),
        job_row('backend-web-developer-justeat', 'Backend Web Developer', 'Just Eat Takeaway', 'London', '£50,000 – £65,000', ['PHP', 'JavaScript', 'SQL', 'MySQL', 'REST APIs'], 'Develop backend services that power Just Eat UK ordering website and apps.', 'https://careers.justeattakeaway.com/global/en/uk'),
        job_row('ui-developer-futurelearn', 'UI Developer', 'FutureLearn', 'London', '£40,000 – £50,000', ['HTML', 'CSS', 'JavaScript', 'React'], 'Craft FutureLearn course UI so learners can study on any device.', 'https://www.futurelearn.com/info/career-home'),
        job_row('wordpress-developer-agency', 'WordPress Developer', 'Karmarama', 'London', '£35,000 – £45,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'WordPress', 'MySQL'], 'Build WordPress websites for UK brands, from theme development to launch support.', 'https://www.accenture.com/gb-en/careers/jobsearch'),
        job_row('junior-software-tester-cgi', 'Junior Software Tester', 'CGI', 'Bristol', '£25,000 – £30,000', ['HTML', 'CSS', 'Testing', 'SQL'], 'Start a testing career checking web applications delivered for UK clients.', 'https://www.cgi.com/uk/en-gb/careers'),
        job_row('react-developer-sky', 'React Developer', 'Sky Betting & Gaming', 'Leeds', '£48,000 – £62,000', ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'], 'Develop React products for a Leeds-based betting and gaming brand.', 'https://careers.flutteruki.com/our-brands/sky-betting-gaming/'),
        job_row('full-stack-engineer-autotrader', 'Full Stack Engineer', 'Auto Trader', 'Manchester', '£55,000 – £70,000', ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'SQL'], 'Engineer Auto Trader marketplace across frontend and backend systems.', 'https://careers.autotrader.co.uk/'),
        job_row('junior-software-developer-bbc', 'Junior Software Developer', 'BBC', 'Salford', '£29,000 – £36,000', ['HTML', 'CSS', 'JavaScript', 'Git'], 'Join BBC product teams in Salford building public service websites and apps.', 'https://www.bbc.co.uk/careers'),
        job_row('qa-engineer-trainline', 'QA Engineer', 'Trainline', 'Edinburgh', '£40,000 – £52,000', ['HTML', 'CSS', 'JavaScript', 'Testing'], 'Own quality engineering for Trainline web booking experience.', 'https://www.trainlinegroup.com/careers/jobs/'),
        job_row('php-developer-booking', 'PHP Developer', 'Booking.com', 'Manchester', '£45,000 – £60,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'SQL', 'Git', 'REST APIs'], 'Develop Booking.com web platform with PHP, JavaScript, and MySQL.', 'https://jobs.booking.com/'),
        job_row('wordpress-developer-automattic', 'WordPress Developer', 'Automattic', 'Remote (UK)', '£50,000 – £70,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'WordPress', 'MySQL', 'Git'], 'Build WordPress products remotely, using PHP, JavaScript, and MySQL.', 'https://automattic.com/work-with-us/'),
        job_row('full-stack-developer-hostinger', 'Full Stack Developer', 'Hostinger', 'Remote (UK)', '£40,000 – £55,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Git'], 'Build Hostinger hosting tools with a PHP, JavaScript, and MySQL stack.', 'https://www.hostinger.com/career'),
        job_row('web-developer-mailchimp', 'Web Developer', 'Mailchimp', 'London', '£48,000 – £62,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'], 'Develop Mailchimp web experience for campaigns, audiences, and account settings.', 'https://mailchimp.com/jobs/'),
        job_row('frontend-developer-vercel', 'Frontend Developer', 'Vercel', 'London', '£70,000 – £90,000', ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'], 'Create Vercel frontend with HTML, CSS, JavaScript, React, and Next.js.', 'https://vercel.com/careers'),
        job_row('full-stack-developer-wikimedia', 'Full Stack Developer', 'Wikimedia Foundation', 'London', '£55,000 – £70,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Git', 'REST APIs'], 'Build Wikimedia websites with HTML, CSS, JavaScript, PHP, and MySQL.', 'https://wikimediafoundation.org/about/jobs/'),
        job_row('web-developer-etsy', 'Web Developer', 'Etsy', 'London', '£50,000 – £65,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Git'], 'Develop Etsy marketplace website with HTML, CSS, JavaScript, PHP, and MySQL.', 'https://careers.etsy.com/'),
        job_row('laravel-developer-computerlove', 'Laravel Developer', 'Code Computerlove', 'Manchester', '£40,000 – £52,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel', 'MySQL', 'Git'], 'Build Manchester client platforms with Laravel, JavaScript, and MySQL.', 'https://www.codecomputerlove.com/careers/'),
        job_row('junior-full-stack-wpengine', 'Junior Full Stack Developer', 'WP Engine', 'Remote (UK)', '£32,000 – £40,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'WordPress', 'MySQL'], 'Grow as a full stack developer on WordPress hosting, using PHP, JavaScript, and MySQL.', 'https://wpengine.com/careers/'),
        job_row('php-developer-vimeo', 'PHP Developer', 'Vimeo', 'London', '£55,000 – £70,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'SQL', 'Git', 'REST APIs'], 'Develop Vimeo web platform with PHP, JavaScript, and MySQL.', 'https://vimeo.com/jobs/'),
        job_row('frontend-developer-asos', 'Frontend Developer', 'ASOS', 'London', '£50,000 – £65,000', ['HTML', 'CSS', 'JavaScript', 'React', 'Git'], 'Create ASOS shopping pages with HTML, CSS, JavaScript, and React.', 'https://www.asoscareers.asos.com/'),
        job_row('software-engineer-microsoft', 'Software Engineer', 'Microsoft', 'London', '£65,000 – £85,000', ['JavaScript', 'TypeScript', 'React', 'Git'], 'Engineer Microsoft web products with JavaScript, TypeScript, and React.', 'https://careers.microsoft.com/'),
        job_row('web-developer-trivago', 'Web Developer', 'trivago', 'London', '£45,000 – £58,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'], 'Develop trivago hotel search website with HTML, CSS, JavaScript, PHP, and MySQL.', 'https://company.trivago.com/careers/'),
        job_row('junior-web-developer-kinsta', 'Junior Web Developer', 'Kinsta', 'Remote (UK)', '£30,000 – £38,000', ['HTML', 'CSS', 'JavaScript', 'PHP', 'WordPress', 'MySQL'], 'Start a web development career on WordPress hosting, using HTML, CSS, JavaScript, PHP, and MySQL.', 'https://kinsta.com/careers/'),
        job_row('full-stack-developer-shopify', 'Full Stack Developer', 'Shopify', 'Remote (UK)', '£70,000 – £90,000', ['HTML', 'CSS', 'JavaScript', 'React', 'MySQL', 'Git'], 'Build Shopify commerce tools with JavaScript, React, and MySQL.', 'https://www.shopify.com/careers/'),
    ];
}

function job_row(
    string $slug,
    string $title,
    string $company,
    string $location,
    string $salary,
    array $skills,
    string $summary,
    string $apply
): array {
    return [
        'slug' => $slug,
        'title' => $title,
        'company' => $company,
        'location' => $location,
        'salary' => $salary,
        'skills' => $skills,
        'summary' => $summary,
        'apply' => $apply,
    ];
}

function catalog_job(string $slug): ?array
{
    foreach (catalog_jobs() as $job) {
        if ($job['slug'] === $slug) {
            return $job;
        }
    }

    return null;
}

function catalog_job_text(array $job): string
{
    return implode(' ', [
        $job['title'],
        $job['company'],
        $job['summary'],
        implode(' ', $job['skills']),
    ]);
}
