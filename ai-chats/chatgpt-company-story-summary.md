# Company Story Summary

ChatGPT chat, messages unedited: https://chatgpt.com/share/6b374a90-909c-83e8-840d-3baf83980ad3

Tags such as `<box>` are ChatGPT's own layout codes, left as they were.

---

**You said:**

# A company’s story

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Saturday, 2 January at 11:59 pm India time**.

## The task: tell a company’s story

Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

- Show what happened to the company, year by year
- Show how revenue and profit changed
- Find the problems hidden in the data, and tell the reader how you handled them
- Make it work as well on a phone as on a laptop

[**Download the filings (JSON)**](https://careers.filesure.in/public/data/filings.json)



Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).



**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

explain what is the problem statement given in the assignment .

Give a simple and easy summary about this project

what is the main motive to build and solve the problem.

---

**ChatGPT said:**

# 1. What is the problem statement?

The assignment asks you to build a **web page that explains the history and financial performance of a company using its official company filings.**

Normally, companies submit different forms and financial documents to the Ministry of Corporate Affairs (MCA) every year. These documents contain important information, but understanding them can be difficult for ordinary business owners because the information is scattered across multiple filings and years.

Your job is to take that raw filing data and turn it into a simple, understandable story.

The assignment provides a JSON file containing the filings of a fictional company. You must use that data to build the page.

# 2. Simple summary of the project

Imagine a business owner opens your website and wants to understand how their company has performed over the last few years.

Instead of reading multiple financial documents, they should be able to open your page and understand the company's journey within one minute.

Your page should answer three main questions:

<box gap={3}>
  <row align=start gap={3}>
    <AsyncImage query="minimal business company timeline infographic milestones illustration" aspectRatio="1:1" maxWidth="104px"/>
    <box flex="1" gap={1}>
      **1. What happened to the company?**

      Show the important events year by year, such as changes in directors, company details, filings and other significant developments.
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <AsyncImage query="minimal financial dashboard revenue profit growth line chart illustration" aspectRatio="1:1" maxWidth="104px"/>
    <box flex="1" gap={1}>
      **2. How is the company performing financially?**

      Display revenue and profit over different financial years. Help users understand whether the business is growing, declining or facing losses.
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <AsyncImage query="data quality warning magnifying glass analytics illustration" aspectRatio="1:1" maxWidth="104px"/>
    <box flex="1" gap={1}>
      **3. Are there any hidden problems in the data?**

      Identify missing, inconsistent, unusual or conflicting information. Explain what the problem is and how your application handled it.
    </box>
  </row>
</box>

# 3. What exactly do you need to build?

You need to create a responsive company-story webpage with these core parts:

| Component | What it should do |
|---|---|
| Company overview | Give a quick understanding of the company |
| Year-by-year timeline | Show important company events and changes |
| Financial dashboard | Show revenue and profit trends |
| Data quality analysis | Identify missing, inconsistent or suspicious data |
| Data handling explanation | Tell users how the application handled those problems |
| Responsive design | Work properly on mobile phones and computers |

You should also make sure the application behaves properly when the input data is empty, incorrect or unusually large.

# 4. What is the main motive behind this project?

<box gap={2}>
  <title size="xl" color="default">Turn complex company filings into a clear business story.</title>
  <AsyncImage query="professional business owner reviewing simple financial analytics dashboard on laptop clean modern office" aspectRatio="16:9" width="100%"/>
</box>

The main objective is to make company information easier to understand and act upon.

Think about the different people who might use FileSure:

- **Business owners** want to understand how their company is performing.
- **Chartered Accountants (CAs)** want to quickly review financial history and identify inconsistencies.
- **Lawyers** want to understand company changes, directors and filing history.
- **Business analysts and investors** want to evaluate a company's financial performance and history.

Instead of making these people manually read multiple MCA documents, FileSure wants to present the important information in one clear, reliable view.

# 5. What is FileSure actually testing through this assignment?

This is not just a frontend development task. The company wants to evaluate how well you can use AI and engineering skills to solve a real-world problem.

| Assessment area | What they expect |
|---|---|
| AI steering – 35 points | How effectively you use AI, write prompts, evaluate its output and correct mistakes |
| System architecture – 20 points | How you structure the application and process data |
| Functionality – 20 points | Whether all required features actually work |
| Presentation – 15 points | How clearly the company story and information are presented |
| Design – 10 points | Visual quality, usability and responsive design |

They particularly care about whether your application produces **accurate information**, not just attractive charts and UI.

# 6. Understand the project through a simple example

Imagine the fictional company has the following financial history:

| Financial year | Revenue | Profit |
|---|---:|---:|
| FY 2022 | ₹10 lakh | ₹2 lakh |
| FY 2023 | ₹15 lakh | ₹3 lakh |
| FY 2024 | ₹20 lakh | ₹4 lakh |
| FY 2025 | ₹25 lakh | -₹2 lakh |

Your application should not just display this table.

It should explain the story:

- Revenue increased consistently over the years.
- The company was profitable during the first three years.
- In FY 2025, revenue increased, but the company reported a loss.
- This unusual financial change should be highlighted for the reader.

The example above is fictional and only demonstrates the expected output.

---

## Final understanding

**You are building a Company Storytelling and Financial Analysis application.**

The input is raw company filing data (JSON).

The application processes and validates that data, identifies important events and financial trends, detects data-quality problems, and presents everything through a simple, professional and mobile-friendly interface.

**The real challenge is not displaying company data. It is understanding the data correctly and explaining what it means to a business owner in one minute.**

---

**You said:**

what are the edge cases and important components which must be consider for better development and what problems that can be faced during development and while the real user access the developed web page

---

**ChatGPT said:**

I’ll break this into three practical areas: what the application must contain, edge cases to design for, and risks both during development and after real users access it. I’ll also check the supplied filings dataset so the advice reflects the actual input structure rather than generic dashboard guidance.

---

**ChatGPT said:**

For this FileSure assignment, you should think beyond building a financial dashboard. You are building a **reliable data-processing system that converts potentially messy company records into an accurate, understandable business story.**

The most important engineering challenge is ensuring that the application does not misinterpret financial data, hide inconsistencies, or tell users something that the original filings do not support.

I checked the actual [filings.json dataset](https://careers.filesure.in/public/data/filings.json). It already contains several deliberate-looking data-quality challenges. These are particularly important because your application should be able to detect and explain them.

# 1. Important edge cases in the provided dataset

Here are the issues your application should handle.

| Problem | What happens in this dataset | Expected application behaviour |
|---|---|---|
| Duplicate records | Filing ID `S1081` appears twice with identical data | Detect and avoid counting it twice |
| Different date formats | Dates use both `YYYY-MM-DD` and `DD/MM/YYYY` | Normalize dates correctly |
| Mixed financial units | Values use rupees, lakhs and crores | Convert everything to one common unit |
| Revised financial filing | FY 2021–22 has original and revised accounts | Use the appropriate revised record without losing history |
| Missing financial year | No Accounts filing is provided for FY 2020–21 | Show a data gap, not zero revenue |
| Conflicting chronology | A loan repayment is dated June 2019, while its registration is dated January 2020 | Flag the unusual sequence |
| Unusual financial movement | Revenue falls significantly in FY 2023–24 and rises sharply in FY 2024–25 | Highlight the unusual movement and investigate unit/data issues |
| Different filing types | Some records represent accounts, directors, loans and share allotments | Process each filing according to its type |

These issues are visible in the supplied records. <Cite refs={["turn558797view0"]}/>

## Specific examples you must handle

<box border radius="lg" gap={3} padding={3}>
  **A. Mixed financial units**

  <text color="secondary" size="sm">The same financial metric is reported in different units.</text>
  <row align="center" justify="between">
    **FY 2016–17**
    <badge color="info">Rupees</badge>
  </row>
  <title size="xl" color="default" tabularNums>₹18.4 lakh</title>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **FY 2022–23**
    <badge color="info">Crores</badge>
  </row>
  <title size="xl" color="default" tabularNums>₹6.38 crore</title>
  **Engineering solution:** Convert all amounts into INR internally before performing calculations or comparisons.
  <divider color="subtle"/>
  **B. Revised financial records**

  FY 2021–22 has two Accounts filings:

  | Record | Revenue | Profit |
  |---|---:|---:|
  | Original | ₹402.9 L | ₹31.5 L |
  | Revised | ₹412.9 L | ₹29.8 L |

  **Engineering solution:** Display the revised values as the selected financial figures, identify them as revised, and allow the reader to inspect the original filing.
  <divider color="subtle"/>
  **C. Suspicious financial movement**

  <Chart content={{"chartType":"line","meta":{"title":"Reported revenue","description":"Selected reported values converted to lakhs. The figures are not independently verified or corrected."},"xKey":"year","series":[{"dataKey":"revenue","label":"Revenue","valueSuffix":" L"}],"data":[{"year":"FY 2021–22","revenue":412.9},{"year":"FY 2022–23","revenue":638},{"year":"FY 2023–24","revenue":8.91},{"year":"FY 2024–25","revenue":1124.6}]}}/>
  **Engineering solution:** Flag the sharp changes for review. Do not silently modify the original figures or automatically assume that they are mistakes.
</box>

**Important principle:** An unusual value is not necessarily an incorrect value. Your application must distinguish between a confirmed data error, a possible anomaly and a missing piece of information.

---

# 2. Important components your application must have

I recommend designing the application around the following components.

## A. Core application components

<box border radius="lg" padding={3} gap={3}>
  <row align=center gap={2}>
    <icon name="building-2" color="#0D9488" size="xl"/>
    **1. Company overview**
  </row>
  Display:
  - Company name.
  - Incorporation date, if available.
  - Number of filings processed.
  - Financial years covered.
  - Important highlights.
  - Overall data-quality status.

  The user should understand which company they are viewing immediately.
  <divider color="subtle"/>
  <row align=center gap={2}>
    <icon name="calendar-days" color="#0D9488" size="xl"/>
    **2. Company timeline**
  </row>
  Show important events in chronological order.

  Examples:
  - Company incorporated.
  - Director joined or left.
  - Shares allotted.
  - Loan registered or repaid.
  - Annual accounts filed.

  Each event should have its filing date, description, filing ID and relevant details.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <icon name="chart-no-axes-combined" color="#0D9488" size="xl"/>
    **3. Financial dashboard**
  </row>
  Show:
  - Revenue by financial year.
  - Profit or loss by financial year.
  - Year-over-year growth.
  - Profit margin.
  - Best and worst reported financial years.

  Provide charts with a simple table as an alternative. Show losses clearly and never represent missing values as zero.
  <divider color="subtle"/>
  <row align=center gap={2}>
    <icon name="shield-alert" color="#D97706" size="xl"/>
    **4. Data quality and anomaly detection**
  </row>
  This is one of the most important components.

  Identify:
  - Duplicate filings.
  - Missing records or financial years.
  - Conflicting records.
  - Revised filings.
  - Unusual financial changes.
  - Invalid or inconsistent dates.
  - Incorrect or unknown units.

  Classify findings as:
  <row wrap="wrap" gap={2}>
    <badge color="danger">Error</badge>
    <badge color="warning">Warning</badge>
    <badge color="info">Information</badge>
  </row>
  Explain what was detected, its impact and how the application handled it.
  <divider color="subtle"/>
  <row align=center gap={2}>
    <icon name="file-search" color="#0D9488" size="xl"/>
    **5. Filing details and audit trail**
  </row>
  Let users inspect the source filing behind important numbers and events.

  Include:
  - Filing ID.
  - Filing type.
  - Filing date.
  - Financial year.
  - Original values.
  - Whether the record was revised, duplicated or excluded from calculations.

  This makes the application more trustworthy.
  <divider color="subtle"/>
  <row align=center gap={2}>
    <icon name="message-square-text" color="#0D9488" size="xl"/>
    **6. Company story and insights**
  </row>
  Convert processed information into short explanations.

  Example:

  "The company increased its reported revenue during FY 2021–22 and FY 2022–23. A substantial decline appears in FY 2023–24, followed by a sharp increase in FY 2024–25. These movements require verification because the reported values vary significantly."

  Insights should be based on verified calculations and detected events, not invented explanations.
</box>

## B. Data processing architecture

This is probably the most important engineering decision in your project.

Do not directly read the JSON file and display its values in charts. Create a proper data-processing pipeline.

A recommended architecture:

<box border radius="lg" padding={3} gap={2} align=center>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    <icon name="file-json" size="xl" color="#0D9488"/>
    **Raw JSON filings**

    <text color="secondary" size="xs">Original data from the provided source</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    **1. Data ingestion and validation**

    <text color="secondary" size="xs">Check JSON, structure, fields and data types</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    **2. Data normalization**

    <text color="secondary" size="xs">Normalize dates, units, financial years and filing types</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    **3. Data cleaning and reconciliation**

    <text color="secondary" size="xs">Handle duplicates, revisions and conflicting records</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(217,119,6,0.10)" radius="md" padding={3} width="100%" align=center>
    **4. Quality and anomaly analysis**

    <text color="secondary" size="xs">Detect suspicious values, gaps and inconsistencies</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    **5. Business logic and calculations**

    <text color="secondary" size="xs">Calculate revenue, profit, margins and growth</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(13,148,136,0.10)" radius="md" padding={3} width="100%" align=center>
    **6. Presentation layer**

    <text color="secondary" size="xs">Timeline, dashboard, charts, warnings and insights</text>
  </box>
</box>

### Important engineering rules for this pipeline

**1. Preserve the original data.**

Never overwrite raw filing values during normalization. Maintain separate raw and processed representations.

**2. Normalize financial amounts before calculations.**

For example:

- ₹1 lakh = ₹100,000.
- ₹1 crore = ₹10,000,000.

Internally store amounts in a common base unit, such as INR. Format them into lakhs or crores only when displaying them.

**3. Handle revised filings intelligently.**

Do not add original and revised financial statements together. Select the appropriate version for the main financial view and preserve the revision history.

**4. Keep missing and zero values separate.**

A missing revenue value does not mean zero revenue. A zero value is an actual reported value.

**5. Keep a connection between every displayed insight and its source.**

For example, if the dashboard reports a loss, the user should be able to identify which filing contains that figure.

---

# 3. Edge cases you must consider

Beyond the problems in the provided JSON, your application should be prepared for unexpected inputs.

Here is a practical edge-case checklist.

## A. Input and JSON edge cases

| Edge case | Required handling |
|---|---|
| Empty JSON file | Show an informative empty state |
| Empty filings array | Explain that there are no filings to analyze |
| Invalid JSON syntax | Show a readable data error |
| Missing company name | Show an unavailable label |
| Missing financial fields | Display unavailable values |
| `null` values | Handle without crashing |
| Unexpected field types | Validate and report the issue |
| Extra unknown fields | Ignore safely or preserve without breaking |
| Very large JSON | Avoid blocking the interface |
| Network request failure | Show retry or error state |

For example, the application should never display a blank white page just because the data could not be loaded.

## B. Financial calculation edge cases

These are particularly important because financial mistakes can mislead business owners.

| Edge case | What you should do |
|---|---|
| Negative profit | Display it as a loss |
| Negative revenue | Flag it for review |
| Zero revenue | Do not calculate profit margin using division by zero |
| Missing profit | Show profit as unavailable |
| Previous year's revenue is zero | Do not calculate a normal percentage growth rate |
| Previous year's profit is negative | Handle the growth comparison carefully |
| Huge financial values | Use appropriate numeric precision and formatting |
| Different units | Convert before comparing |
| Missing financial year | Preserve a visible gap |
| Multiple accounts in one year | Resolve revisions or conflicts before calculating |

### Be careful with percentage calculations

Revenue growth:

\[
\text{Growth} =
\frac{\text{Current Revenue}-\text{Previous Revenue}}
{\text{Previous Revenue}}\times100
\]

Profit margin:

\[
\text{Profit Margin} =
\frac{\text{Profit}}{\text{Revenue}}\times100
\]

When the denominator is zero, missing or otherwise unsuitable, the result should be unavailable or described appropriately—not infinity, NaN or a misleading percentage.

## C. Timeline and filing edge cases

| Edge case | Required handling |
|---|---|
| Dates in different formats | Parse using explicit supported formats |
| Invalid dates | Flag and avoid incorrect sorting |
| Records not in chronological order | Sort using actual dates |
| Same date for multiple events | Display together or in a stable order |
| Missing financial year | Use the filing date for timeline placement |
| Duplicate event | Avoid repeating it |
| Unknown filing type | Show the original type instead of crashing |
| Director joined and left on same date | Show both events without making assumptions |
| Loan repayment before registration | Flag the unusual chronology |

One particularly important detail: **filing date and financial year are different things.** Don't mix them when generating the company timeline.

## D. Data quality edge cases

You should distinguish these situations:

- **Duplicate:** The same filing appears more than once.
- **Revision:** A later record replaces an earlier reported version.
- **Conflict:** Two records report different values without clear revision information.
- **Missing data:** A field or filing is absent.
- **Anomaly:** A value is unusual compared with other reported values.
- **Invalid data:** A value cannot be interpreted according to the expected format.

Each category needs different handling. Treating all of them as errors will produce misleading warnings.

---

# 4. Problems you may face during development

Here are some realistic challenges you could encounter.

| Development problem | Why it happens | How to prevent it |
|---|---|---|
| Incorrect financial calculations | Different units and unreconciled records | Create and test a centralized calculation engine |
| Wrong timeline order | Sorting dates as strings or using JSON order | Parse dates into comparable date values |
| Duplicate React elements | Duplicate filing IDs used as component keys | Use stable composite keys |
| Wrong financial-year grouping | Different or malformed year formats | Normalize financial years before grouping |
| Misleading charts | Missing periods treated as zero or revisions double-counted | Prepare validated chart data first |
| Incorrect data warnings | Detection rules are too aggressive | Separate warnings from confirmed errors |
| Poor code structure | All calculations implemented inside UI components | Separate data, business logic and presentation |
| AI-generated code bugs | AI assumes data structures or invents logic | Inspect the output and test each important transformation |
| Slow rendering | Too many records or unnecessary component updates | Optimize calculations and rendering |
| Deployment failure | Incorrect asset paths or deployment configuration | Test the production build before publishing |

### A particularly dangerous development mistake

Imagine you use this simple approach:

```javascript
const revenue = filings
  .filter(filing => filing.form === "Accounts")
  .map(filing => filing.revenue);
```

This is not sufficient for a reliable financial dashboard.

It ignores:
- Different units.
- Duplicate records.
- Revised filings.
- Missing values.
- Financial-year grouping.
- Invalid values.

You need to prepare a cleaned and reconciled financial dataset before passing values to the chart.

---

# 5. Problems real users may face when accessing the website

Even when your application works perfectly on your development machine, actual users may experience different problems.

You need to consider these before deployment.

## A. Mobile and responsive problems

<grid columns={2} gap={2}>
  <grid-item>
    <AsyncImage query="professional financial dashboard desktop wide screen responsive web design" aspectRatio="5:4" width="100%"/>
    **Laptop / Desktop**
    <text color="secondary" size="xs">Multiple charts, timeline and financial summaries can be displayed together.</text>
  </grid-item>
  <grid-item>
    <AsyncImage query="mobile phone responsive financial analytics dashboard UI design" aspectRatio="5:4" width="100%"/>
    **Mobile**
    <text color="secondary" size="xs">Limited screen space requires a carefully designed vertical layout.</text>
  </grid-item>
</grid>

Common problems:

- Financial tables overflow the screen.
- Charts become too small to understand.
- Timeline cards are difficult to read.
- Buttons are too small to tap.
- Navigation takes up too much space.
- Text becomes difficult to read on smaller displays.

**Solution:** Use a mobile-first responsive layout. Convert complex tables into scrollable or stacked layouts and ensure charts resize properly.

## B. Network and loading problems

Real users may have slow internet connections or temporarily lose connectivity.

Consider:

- JSON takes too long to load.
- API or hosting server is unavailable.
- Data loading fails halfway.
- Browser refreshes during loading.
- User tries to access a page without internet.

**Solution:** Add loading states, meaningful error messages, appropriate request timeouts, retry functionality and caching where appropriate.

## C. Browser and compatibility problems

Your website should work across:

- Google Chrome.
- Microsoft Edge.
- Firefox.
- Safari.
- Android browsers.
- iOS browsers.

Check font rendering, chart compatibility, date formatting and responsive behaviour.

## D. Accessibility problems

Your users may include people who have difficulty distinguishing colours or navigating with a mouse.

Consider:

- Do not use only red and green to communicate profit and loss.
- Add labels and legends to charts.
- Maintain readable text and sufficient contrast.
- Support keyboard navigation.
- Add descriptive labels to interactive controls.
- Make important information available without relying exclusively on visual charts.

## E. Trust and interpretation problems

This matters especially for FileSure's target audience.

A CA or business owner may make decisions based on the information displayed.

Your application must not:

- Present unverified data as confirmed facts.
- Hide suspicious financial values.
- Confuse missing filings with non-compliance.
- Treat an unusual financial movement as fraud.
- Claim that a director is currently active without enough information.
- Present an AI-generated explanation as an official MCA statement.

Every important conclusion should be traceable to the underlying filing.

---

# 6. Additional components that will improve engineering quality

These are not all explicitly required, but they can make your implementation much stronger.

| Component | Why it matters |
|---|---|
| Centralized data validation | Prevents invalid data from reaching the UI |
| Normalization service | Keeps dates, units and financial years consistent |
| Revision management | Ensures financial reports aren't double-counted |
| Anomaly detection engine | Identifies potential problems systematically |
| Audit trail | Makes data transformations transparent |
| Error boundaries | Prevents one component failure from crashing the entire page |
| Responsive chart system | Improves mobile usability |
| Automated testing | Protects against calculation and regression bugs |
| Performance optimization | Helps handle larger datasets |
| Accessibility support | Makes the application usable by more people |

### One important security consideration

Treat the JSON data as untrusted input. Never render arbitrary source strings as executable HTML, use `eval()` on input, or assume that future filing data will always be safe. Validate data types and safely render text.

Even if this is a frontend-only assignment, this is a good production engineering practice.

# 7. Testing checklist before deployment

You should test the following scenarios before submitting the project.

{@body const tests = [
["Valid dataset","The provided JSON loads and the company story is displayed correctly."],
["Duplicate filing","An exact duplicate does not inflate filing counts or financial totals."],
["Revised filing","The revised financial data is selected and the original remains inspectable."],
["Mixed financial units","Rupees, lakhs and crores are correctly normalized."],
["Missing financial year","The gap is visible and is not treated as zero revenue."],
["Negative profit","The application correctly displays a loss."],
["Zero revenue","No division-by-zero errors or misleading percentages appear."],
["Invalid date","The record is flagged without breaking the timeline."],
["Conflicting loan dates","The chronology is identified as unusual."],
["Empty data","An understandable empty state is shown."],
["Invalid JSON","A friendly error is displayed."],
["Very large data","The application remains responsive."],
["Mobile screen","No unwanted horizontal overflow or broken layout."],
["Browser refresh","The deployed page loads correctly after refreshing."],
["Slow network","Loading and retry states behave properly."]
]}
{@body const [done,setDone] = DIL.useState([])}
<box border radius="lg" padding={3} gap={3}>
  <row align=center justify="between">
    **Development test tracker**
    <badge color={done.length===tests.length?"success":"info"}>{done.length}/{tests.length} passed</badge>
  </row>
  <box background="surface-tertiary" height="7px" radius="full" clip>
    <box background="#0D9488" height="7px" radius="full" width={`${done.length/tests.length*100}%`}/>
  </box>
  {#each tests as t,i}
    <checkbox key={i} checked={done.includes(i)} onChange={v=>setDone(old=>v?[...old,i]:old.filter(x=>x!==i))}>
      <box gap={1}>
        **{t[0]}**
        <text color="secondary" size="xs">{t[1]}</text>
      </box>
    </checkbox>
  {/each}
  <button color="secondary" variant="outline" size="sm" block onClick={()=>setDone([])}>Reset checklist</button>
</box>

# 8. What should you prioritize for this 3-hour assignment?

Don't spend all your time building optional features. The best approach is to complete the required functionality first and then improve its reliability and presentation.

My recommended priority:

<box border radius="lg" padding={3} gap={3}>
  <box gap={1}>
    <badge color="danger">Priority 1 · Must have</badge>
    **Correct data processing**
    - JSON ingestion and validation.
    - Financial unit conversion.
    - Duplicate and revised record handling.
    - Correct financial calculations.
    - Accurate year-by-year timeline.
    - Data quality warnings.
  </box>
  <divider color="subtle"/>
  <box gap={1}>
    <badge color="warning">Priority 2 · Essential experience</badge>
    **User interface and usability**
    - Company overview.
    - Financial dashboard.
    - Interactive company timeline.
    - Clear anomaly explanations.
    - Filing details.
    - Responsive mobile layout.
  </box>
  <divider color="subtle"/>
  <box gap={1}>
    <badge color="info">Priority 3 · Engineering quality</badge>
    **Reliability and robustness**
    - Empty and error states.
    - Unit and integration tests.
    - Performance.
    - Accessibility.
    - Browser compatibility.
    - Deployment verification.
  </box>
  <divider color="subtle"/>
  <box gap={1}>
    <badge>Priority 4 · Polish</badge>
    **Additional improvements**
    - Smooth navigation.
    - Refined charts and transitions.
    - Better financial insights.
    - Filtering and search.
    - Detailed audit trail.
  </box>
</box>

## 9. My recommended technical approach

A clean frontend architecture could look like this:

```text
src/
│
├── components/
│   ├── CompanyOverview
│   ├── FinancialDashboard
│   ├── FinancialCharts
│   ├── CompanyTimeline
│   ├── DataQualityPanel
│   └── FilingDetails
│
├── services/
│   ├── dataLoader
│   ├── dataValidator
│   ├── dataNormalizer
│   ├── duplicateDetector
│   ├── revisionResolver
│   └── anomalyDetector
│
├── utils/
│   ├── dateUtils
│   ├── financialUtils
│   └── formatUtils
│
├── hooks/
│   └── useCompanyData
│
├── data/
│   └── filings.json
│
├── tests/
│   ├── financialUtils.test
│   ├── dataNormalizer.test
│   └── anomalyDetector.test
│
└── App
```

You can adapt this to your chosen framework rather than following it rigidly.

---

# 10. The five most important things to remember

1. **Accuracy before appearance:** Beautiful charts are useless when the underlying calculations are wrong.
2. **Never silently correct data:** Explain what is wrong, what was changed for analysis, and what remains uncertain.
3. **Preserve traceability:** Every important number and insight should be connected to its original filing.
4. **Design for real users:** A CA or business owner should understand the company's situation without technical instructions.
5. **Test unexpected situations:** Your application should handle incomplete, inconsistent, duplicated and large datasets without crashing.

**My biggest recommendation:** Invest most of your engineering effort in the data normalization, revision handling and anomaly detection layers. These are where the real complexity of this assignment lies.

A polished UI may attract attention, but a reliable data-processing system that explains its decisions is what will make your FileSure project stand out.

---

**You said:**

*Attached: FileSure_Complete_Development_Plan(1).md*

Give the prompts in the systematic way 
and make sure uh polish the prompts efficently

---

**ChatGPT said:**

I recommend using **a sequence of focused Claude Code prompts instead of one massive prompt**. This will help Claude understand the existing application, identify engineering gaps, implement improvements systematically, and verify its work without unnecessarily rewriting working code.

I've structured these prompts around your uploaded FileSure development plan, including the actual dataset issues, data-processing architecture, financial calculations, responsive UI, testing and deployment requirements. <FileCite ref_id="turn0file0" line_range_start={10} line_range_end={35}/> <FileCite ref_id="turn0file0" line_range_start={40} line_range_end={102}/>

# FileSure – Systematic Claude Code Prompt Pack

<box border radius="lg" padding={3} gap={2}>
  **Recommended execution order**

  <list connector="solid" marker="number" gap={2}>
    <list-item>
      **Project understanding and audit**

      Understand the assignment and inspect the existing codebase.
    </list-item>
    <list-item>
      **Data engineering**

      Improve validation, normalization, data cleaning and processing.
    </list-item>
    <list-item>
      **Financial intelligence**

      Fix financial calculations, duplicates, revisions and anomalies.
    </list-item>
    <list-item>
      **Company story engine**

      Build the timeline, findings and evidence-backed insights.
    </list-item>
    <list-item>
      **UI/UX engineering**

      Improve the complete user experience and visual presentation.
    </list-item>
    <list-item>
      **Reliability**

      Handle edge cases, mobile responsiveness and accessibility.
    </list-item>
    <list-item>
      **Testing and optimization**

      Verify correctness, performance and production readiness.
    </list-item>
    <list-item>
      **Final engineering audit**

      Identify remaining gaps and fix verified issues.
    </list-item>
    <list-item>
      **Deployment and submission**

      Prepare the repository, live application, README and demonstration.
    </list-item>
  </list>
</box>

**Important:** Execute these prompts one by one. Review the changes and test results before moving to the next prompt.

---

<WritingBlock id="62841" variant="document"># PROMPT 0 — MASTER PROJECT INSTRUCTIONS

Act as a Senior Full-Stack Engineer, Data Engineer, Software Architect, UI/UX Engineer and Quality Assurance Engineer working on the FileSure company-story assignment.

Your responsibility is to improve the existing FileSure application into a reliable, production-quality company-story experience.

## 1. Understand the actual objective

Build a web application that transforms raw MCA-style company filings into a clear, accurate and understandable company story.

A business owner, Chartered Accountant or lawyer should be able to understand the company's financial performance, important historical events and data-quality concerns within approximately one minute.

The application must:

- Explain the company story year by year.
- Present accurate revenue and profit/loss trends.
- Detect and explain problems in the source data.
- Preserve the relationship between displayed information and original filing records.
- Work reliably on mobile, tablet and desktop.
- Handle incomplete, invalid and unusually large datasets gracefully.

## 2. Engineering principles

Follow these principles throughout the implementation:

1. Accuracy before visual appearance.
2. Preserve original source data.
3. Never silently correct suspicious financial values.
4. Never invent missing information.
5. Separate data processing, business logic and UI rendering.
6. Use deterministic and explainable calculations.
7. Keep every important metric and finding traceable to its source filing.
8. Prefer simple, maintainable solutions over unnecessary abstractions.
9. Reuse existing working components and architecture where appropriate.
10. Do not introduce features unrelated to the assignment.

## 3. Technology constraints

Prefer the following stack:

- React
- TypeScript
- Vite
- Zod for runtime validation
- Recharts for financial visualizations
- Lucide React for icons
- CSS modules or Tailwind CSS, choosing one consistent styling approach
- Vitest and Testing Library for automated tests
- Playwright for browser testing

Inspect the current project before changing its dependencies or architecture.

Do not introduce an unnecessary backend, database, authentication system, microservices, Redis, Redux or external AI service.

The provided dataset is small and can be processed efficiently in the browser.

## 4. Dataset-specific constraints

The provided company is Tarangini Packaging Private Limited. It is fictional, and all its data is synthetic.

The dataset contains 19 original filing records. Preserve all of them, including duplicate and superseded records.

The correct analytical financial series, expressed in INR lakhs, is:

| Financial Year | Revenue | Profit/Loss |
|---|---:|---:|
| 2016–17 | 18.40 | -3.10 |
| 2017–18 | 96.40 | 4.10 |
| 2018–19 | 214.70 | 18.20 |
| 2019–20 | 198.30 | -22.60 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.90 | 29.80 |
| 2022–23 | 638.00 | 54.00 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1,124.60 | 102.30 |

Mandatory data-handling rules:

- S1081 appears twice with equivalent data and differently formatted dates. Detect it as a semantic duplicate and count it only once analytically.
- S1171 is the explicitly revised FY 2021–22 account. Use it instead of S1166 for the selected financial series, but retain both records.
- FY 2020–21 has no Accounts filing. Represent it as missing, not zero.
- FY 2022–23 is reported in crores. Convert 6.38 crore to ₹638 lakh and 0.54 crore to ₹54 lakh.
- FY 2023–24 must remain ₹8.91 lakh revenue and ₹0.77 lakh profit. Flag its unusual movement without changing its reported values.
- Flag the following sharp movement in FY 2024–25 for review.
- Flag the apparent loan chronology issue involving S1190 and S1102. Do not claim they are definitively the same loan.
- Show Arvind Rao leaving and Farah Khan joining as two independent events on 2020-12-02.
- Preserve shareholder counts as reported snapshots. Do not invent the sequence of changes between snapshots.

## 5. Mandatory working approach

For every implementation task:

1. Inspect the existing code before editing.
2. Identify the exact files requiring changes.
3. Understand dependencies and existing behaviour.
4. Describe the implementation approach briefly.
5. Implement only the necessary changes.
6. Add or update relevant tests.
7. Run the appropriate validation commands.
8. Inspect the actual output and identify remaining issues.
9. Report changed files, test results and unresolved limitations.

Never claim a feature or test works unless you have verified it.

Do not rewrite the entire application just to introduce a preferred architecture. Preserve working functionality.

Do not fabricate AI conversation exports. Actual AI chats must be exported using the original platform's export functionality and kept unedited in the required ai-chats folder.

These instructions apply to every subsequent task in this project.</WritingBlock>

---

## Phase 1 — Understand the existing application

<badge color="success">Start here</badge>

<WritingBlock id="62842" variant="standard"># PROMPT 1 — COMPLETE PROJECT AUDIT AND GAP ANALYSIS

Before modifying any code, perform a comprehensive technical audit of the existing FileSure application.

Your objective is to understand what has already been implemented, identify engineering weaknesses and determine exactly what needs improvement to satisfy the internship assignment.

## 1. Inspect the complete project

Examine:

- Project structure and dependencies.
- React components and application entry points.
- Data-loading mechanisms.
- JSON parsing and processing logic.
- Financial calculations.
- Timeline generation.
- Data-quality and anomaly detection.
- UI/UX implementation.
- Responsive behaviour.
- Error and empty states.
- Existing automated tests.
- Build and deployment configuration.

Inspect actual implementation rather than relying on filenames or comments.

## 2. Verify the application against the assignment

Evaluate all five assessment categories:

1. AI steering and engineering decisions.
2. System architecture.
3. Functionality.
4. Presentation.
5. Visual design.

Check whether the application correctly delivers:

- Company overview.
- Year-by-year company story.
- Revenue and profit trends.
- Financial calculations.
- Company timeline.
- Duplicate and revision detection.
- Data-quality findings.
- Explanation of data-handling decisions.
- Source filing traceability.
- Responsive mobile and desktop layouts.
- Empty, invalid and large-data states.

## 3. Audit the actual dataset handling

Compare the application's output and calculations against the provided source JSON.

Specifically verify:

- The 19 original records.
- Duplicate S1081.
- Revised filing S1171 versus S1166.
- Missing FY 2020–21.
- Rupees, lakhs and crores conversion.
- FY 2022–23 normalized values.
- FY 2023–24 unusual reported financial values.
- FY 2024–25 revenue movement.
- Loan chronology involving S1190 and S1102.
- Same-day director transition.

Identify any incorrect assumptions or unsupported conclusions.

## 4. Engineering evaluation

Evaluate:

- Separation of concerns.
- Code duplication.
- Component complexity.
- Data-processing efficiency.
- Type safety.
- Error handling.
- Dependency usage.
- Security of input handling.
- Accessibility.
- Test coverage.
- Production build reliability.

## 5. Required output

Create a prioritized gap-analysis report with:

| Area | Existing implementation | Identified problem | Recommended solution | Priority |
|---|---|---|---|---|

Classify findings as:

- Critical: incorrect data or broken required functionality.
- High: important engineering or usability weakness.
- Medium: meaningful improvement.
- Low: optional polish.

Also provide:

1. Current architecture overview.
2. Data-flow explanation.
3. Important bugs and risks.
4. Files requiring changes.
5. Recommended implementation sequence.
6. Features that are already implemented correctly and should not be rewritten.

IMPORTANT:

This is an audit-only task. Do not modify source code, install dependencies or restructure the project.

Finish by presenting the highest-priority implementation tasks so they can be addressed systematically.</WritingBlock>

## Phase 2 — Improve the data engineering

<WritingBlock id="62843" variant="standard"># PROMPT 2 — DATA PROCESSING ARCHITECTURE, VALIDATION AND NORMALIZATION

Using the previous project audit, improve the data-processing foundation of FileSure.

Do not rebuild functioning modules unnecessarily. Focus on the identified gaps.

## Objective

Build a reliable data pipeline that converts raw filing JSON into validated, normalized and structured company records.

## 1. Data ingestion

Ensure the application:

- Loads the original JSON correctly.
- Handles network and JSON parsing errors.
- Validates the root company structure.
- Checks that filings is an array.
- Handles empty and missing datasets.
- Preserves the original source records.
- Does not crash when an individual filing is malformed.

## 2. Runtime validation

Use Zod or the existing validation library.

Implement appropriate validation for each known filing type:

- Accounts.
- Annual return.
- Incorporation.
- Share allotment.
- Loan registered.
- Loan repaid.
- Director joined.
- Director left.

Handle unknown filing types safely.

When a record contains invalid or missing fields:

- Retain the original record.
- Record its validation issues.
- Mark it as valid, partial or invalid.
- Exclude only information that cannot safely participate in the relevant calculation.
- Make the problem visible to the user.

Do not silently discard records.

## 3. Date normalization

Support the explicitly observed formats:

- YYYY-MM-DD
- DD/MM/YYYY

Requirements:

- Parse formats deterministically.
- Validate actual calendar dates.
- Handle leap years.
- Reject impossible dates.
- Preserve the original date string.
- Store successfully parsed dates canonically as YYYY-MM-DD.

Do not depend exclusively on permissive JavaScript Date parsing.

## 4. Financial normalization

Normalize all supported financial amounts to INR before performing calculations.

Support:

- Rupees.
- Lakhs.
- Crores.

Preserve:

- Original amount.
- Original unit.
- Normalized INR amount.

Reject unsupported or missing units from normalized calculations and generate meaningful data-quality findings.

Do not automatically guess units.

Preserve negative profit values and distinguish zero, null and missing data.

## 5. Financial-year normalization

Implement explicit financial-year parsing.

Requirements:

- Validate the expected year format.
- Preserve the original value.
- Store a canonical representation.
- Sort by the financial-year starting year.
- Handle missing and invalid values without inventing a year.

## 6. Architecture requirements

Keep raw input, validated records and normalized records separate.

Create reusable, testable data-processing functions.

Avoid placing parsing or normalization logic inside React components.

Do not duplicate processing logic across different components.

## 7. Tests

Add tests for:

- Valid and invalid JSON.
- Missing company fields.
- Unknown filing types.
- Mixed date formats.
- Invalid calendar dates.
- Rupees-to-INR conversion.
- Lakhs-to-INR conversion.
- Crores-to-INR conversion.
- Negative financial values.
- Missing monetary units.
- Null values.
- Empty filings.

## Acceptance criteria

The original source data remains unchanged, every original record is represented, supported values are normalized correctly, and malformed individual records do not crash the overall application.

After implementation, run the relevant tests and report all changes and results.</WritingBlock>

<WritingBlock id="62844" variant="standard"># PROMPT 3 — DUPLICATE DETECTION, REVISION RESOLUTION AND FINANCIAL CALCULATION ENGINE

Improve the financial intelligence and reconciliation layer of FileSure.

This is a critical correctness task. Do not focus on UI styling in this phase.

## 1. Duplicate detection

Implement semantic duplicate detection.

The algorithm must:

- Compare normalized filing information.
- Handle equivalent dates represented in different formats.
- Avoid comparing entire raw JSON strings.
- Identify exact duplicate records.
- Preserve every original filing.
- Assign stable duplicate-group references.
- Ensure duplicates are not counted twice in analytical calculations.

For S1081, both records must remain accessible, but only one must contribute to the analytical financial series.

### Conflicting identifiers

If the same filing ID appears with materially different content:

- Do not silently select one.
- Generate a conflict finding.
- Preserve both records.
- Prevent ambiguous values from contaminating calculations.

Do not automatically delete records with similar content but different IDs.

## 2. Revised financial statement handling

Implement explicit revision resolution.

Rules:

1. An explicit revision or supersession marker takes precedence.
2. A unique valid account can be selected when no conflict exists.
3. Multiple unreconciled accounts must be marked ambiguous.
4. Older versions must remain inspectable.
5. Never select the latest filing date as a substitute for revision evidence.

For FY 2021–22:

- Select S1171.
- Mark S1166 as superseded.
- Retain both.
- Explain why S1171 was selected.

## 3. Build the canonical financial series

Group selected Accounts filings by financial year.

The series must contain the correct values supplied in the master instructions, including an explicit missing row for FY 2020–21.

Each financial year should include:

- Financial year.
- Revenue in INR.
- Profit/loss in INR.
- Display values in lakhs.
- Source filing ID.
- Original unit and value.
- Revision status.
- Data-quality status.

Never substitute missing values with zero.

## 4. Financial calculations

Implement:

### Revenue growth

Calculate year-over-year growth only when both valid periods exist and are genuinely consecutive financial years.

Handle:

- Missing periods.
- Ambiguous periods.
- Zero previous revenue.
- Negative previous revenue.
- Invalid values.

Do not generate misleading percentages.

### Profit margin

Calculate:

Profit Margin = Profit / Revenue × 100

Only calculate when revenue is valid and greater than zero.

Negative profit is valid and must result in a negative margin.

### Display precision

Preserve calculation precision internally and round only for presentation.

## 5. Data processing architecture

Keep these modules logically separate:

- Duplicate detection.
- Revision resolution.
- Financial-year grouping.
- Financial series construction.
- Revenue calculation.
- Profit margin calculation.
- Financial formatting.

Use efficient Map and Set operations where appropriate.

Avoid repeated nested scans and duplicate calculations.

## 6. Mandatory tests

Assert exact expected values and selected filing IDs.

Include:

- S1081 counted once.
- Both S1081 records retained.
- S1171 selected.
- S1166 marked superseded.
- FY 2020–21 represented as missing.
- FY 2022–23 revenue equals ₹638 lakh.
- FY 2022–23 profit equals ₹54 lakh.
- FY 2022–23 profit margin is approximately 8.46%.
- FY 2023–24 values remain unchanged.
- Negative profit calculations work correctly.
- Missing and zero are treated differently.
- Ambiguous revisions are not automatically selected.

Do not stop after tests pass superficially. Verify the actual generated financial series against the expected fixture.

Return a summary of the implementation, changed files, test coverage and unresolved issues.</WritingBlock>

---

## Phase 3 — Build company intelligence

<WritingBlock id="62845" variant="standard"># PROMPT 4 — COMPANY TIMELINE, DATA-QUALITY ENGINE AND BUSINESS STORY

Build or improve the intelligence layer that transforms normalized filings into a meaningful company story.

The objective is to communicate what happened, what changed and what needs review.

## 1. Company timeline

Create timeline events from all supported filing types, not just Accounts.

Include:

- Incorporation.
- Annual returns.
- Financial statements.
- Share allotments.
- Loan registrations.
- Loan repayments.
- Director appointments.
- Director resignations.

Each event should contain:

- Event title.
- Event date.
- Event type.
- Factual description.
- Filing ID.
- Relevant financial or company details.
- Related data-quality findings.

Sort by valid canonical dates.

Keep same-day events separate.

Do not fabricate dates for invalid or missing records. Place those records in an appropriate undated/review section.

## 2. Data-quality and anomaly detection

Create a deterministic and explainable rule-based findings engine.

Implement at least:

- Duplicate filing detection.
- Filing ID conflicts.
- Revised account detection.
- Missing financial years.
- Unusual financial movements.
- Unknown monetary units.
- Unparseable dates.
- Incomplete filings.
- Loan event chronology concerns.

Each finding must contain:

- Stable finding ID.
- Rule code.
- Severity.
- Title.
- Plain-language explanation.
- Evidence filing IDs.
- Affected financial years, if applicable.
- Treatment applied by the system.
- Recommended review.

Keep severity labels meaningful and consistent.

## 3. Dataset-specific requirements

Ensure the application identifies:

### Duplicate filing
S1081 appears twice. Count once analytically and preserve both source entries.

### Revised account
Use S1171 for FY 2021–22 and identify S1166 as superseded.

### Missing financial year
Show FY 2020–21 as missing.

### Unusual financial movement
Highlight the large reported movement from FY 2022–23 to FY 2023–24 and the subsequent movement in FY 2024–25.

Do not change the declared amounts.

### Loan chronology
Show that S1190 records a repayment dated 2019-06-30 and S1102 records a registration dated 2020-01-20.

Describe this as an apparent chronology concern. Do not claim that both entries belong to the same transaction.

### Director transition
Show the director departure and appointment independently on 2020-12-02.

### Shareholder information
Show only the shareholder snapshots present in annual returns. Do not invent intervening events.

## 4. Company story generation

Create a deterministic narrative generation service.

Generate a concise company story based on verified information:

- Company's reporting history.
- Revenue and profitability trends.
- Years with reported losses.
- Missing financial periods.
- Revised accounts.
- Significant company events.
- Unusual financial movements.
- Latest reported financial year.

The writing must be understandable to a non-technical business owner.

Separate source facts from observations requiring review.

Do not claim:

- Fraud.
- Insolvency.
- Regulatory violations.
- Financial misconduct.
- Definitive reporting errors.

Unless supported by actual source evidence, which this synthetic dataset does not establish.

Prefer phrases such as "reported", "not present in the supplied filings" and "flagged for review".

## 5. Traceability

Every important timeline event, financial calculation and finding must link to its underlying filing IDs.

The data engine should expose a structured company view model that the UI can consume directly.

Do not perform calculations or generate factual conclusions inside presentation components.

## 6. Testing

Test all dataset-specific findings, chronology ordering, source associations and generated narrative.

Ensure every finding appears once unless multiple distinct findings are genuinely required.

Report completed logic, evidence references and remaining limitations.</WritingBlock>

---

## Phase 4 — UI/UX engineering

This phase should focus on making the actual application feel like a polished product that could be released on FileSure.in.

<WritingBlock id="62846" variant="standard"># PROMPT 5 — COMPLETE UI/UX IMPROVEMENT AND PROFESSIONAL PRODUCT DESIGN

Act as a Senior Product Designer and Frontend Engineer.

Improve the existing FileSure application into a refined, professional financial intelligence and company-story product.

The target audience includes:

- Business owners.
- Chartered Accountants.
- Lawyers.
- Company professionals.
- Business analysts.

The application must communicate trust, accuracy, clarity and professionalism.

## 1. First inspect the existing UI

Review:

- Page hierarchy.
- Navigation.
- Typography.
- Colour system.
- Spacing.
- Component consistency.
- Chart design.
- Information density.
- Mobile behaviour.
- Interaction patterns.

Identify visual and usability problems before making changes.

Retain good existing design decisions.

## 2. Establish a consistent design system

Create or refine:

- Typography scale.
- Colour tokens.
- Spacing system.
- Border and radius rules.
- Card styles.
- Button styles.
- Form controls.
- Status indicators.
- Responsive breakpoints.

Use a restrained, premium financial-report aesthetic.

Prefer:

- Light neutral backgrounds.
- Clear dark primary text.
- Restrained accent colours.
- Carefully differentiated positive and negative values.
- Clear section hierarchy.
- Consistent spacing.
- Readable chart labels.

Avoid excessive gradients, glassmorphism, unnecessary animation, oversized decorations and generic AI-generated dashboard styling.

## 3. Company overview and first impression

The initial viewport should immediately explain:

- Which company is being analysed.
- What financial period is covered.
- What the company's current reported financial position is.
- Whether there are important data-quality findings.
- What the reader should explore next.

Include an accurate company overview and concise business story.

Show a visible synthetic-data label.

## 4. Financial dashboard

Design clear financial KPI cards for:

- Latest reported revenue.
- Latest reported profit/loss.
- Latest available profit margin.
- Number of original filings.
- Financial reporting coverage.

Each financial metric must have its financial year, unit and source reference where relevant.

Create separate, readable revenue and profit/loss charts.

Requirements:

- Correct financial values.
- Visible zero baseline for profit/loss.
- Clear labels and tooltips.
- Missing-year gaps.
- No misleading missing-data points.
- Responsive sizing.
- Accessible data table equivalents.

Do not make charts visually attractive at the expense of accuracy.

## 5. Company timeline

Create a well-organized chronological experience.

Group or visually distinguish event types.

Display relevant information without requiring users to read raw JSON.

Make each event inspectable and connect it to the corresponding filing details.

## 6. Data-quality experience

Design a clear findings section.

For each finding show:

- What happened.
- Why it matters.
- Which filings are involved.
- How the application handled the issue.
- Whether further review is required.

Avoid alarmist labels and unnecessary warning overload.

The user must understand that an unusual financial movement does not automatically mean an error or misconduct.

## 7. Filing register

Display all original records.

Include:

- Filing ID.
- Filing type.
- Filing date.
- Financial year.
- Processing status.
- Duplicate/revision status.

Provide practical search, filtering and expandable source details.

Do not remove duplicate or superseded records from the source register.

## 8. Interaction quality

Ensure:

- Navigation links work.
- Relevant sections are easy to find.
- Expandable details work correctly.
- Tooltips are useful.
- Buttons have meaningful actions.
- Search and filters work.
- Keyboard and touch interactions work.
- No decorative control appears interactive when it does nothing.

## 9. Design validation

Review the final result at common viewport sizes.

Evaluate visual hierarchy, readability, information density and usability.

Do not change business logic to produce a more attractive chart or KPI.

## Expected result

Deliver a polished, coherent company-story experience rather than a collection of unrelated dashboard widgets.

After implementation, provide a summary of UX improvements and any remaining design limitations.</WritingBlock>

<WritingBlock id="62847" variant="standard"># PROMPT 6 — RESPONSIVE DESIGN, ACCESSIBILITY AND USER FAILURE STATES

Perform a complete usability and resilience improvement pass on FileSure.

The application must work reliably for real visitors using different devices, browsers and network conditions.

## 1. Responsive design

Test and improve:

- Small mobile screens around 360px.
- Common mobile screens around 390px.
- Tablet layouts.
- Laptop screens.
- Large desktop screens.

Verify:

- No horizontal body overflow.
- Charts resize correctly.
- Financial numbers remain readable.
- Tables remain usable.
- Timeline content is not clipped.
- Navigation works on touch devices.
- Buttons have sufficient touch targets.
- Cards stack naturally.

Tables may scroll within their own containers but must not create page-wide horizontal overflow.

## 2. Loading states

Implement appropriate states for:

- Initial JSON loading.
- Delayed loading.
- Loading failure.
- Retry.
- Processing or partial-data situations, where applicable.

Prevent blank screens and layout jumps.

## 3. Empty and invalid states

Test and handle:

- Empty JSON.
- Empty filings array.
- Missing company information.
- No Accounts filings.
- No timeline events.
- Invalid root structure.
- Invalid filing records.
- Unknown filing types.
- Missing financial fields.
- Unsupported financial units.
- Invalid dates.

Show clear explanations rather than displaying broken charts, undefined values or empty white sections.

## 4. Large-data handling

Create a test fixture containing approximately 10,000 synthetic records.

Verify:

- Loading behaviour.
- Processing complexity.
- Memory usage where measurable.
- Rendering responsiveness.
- Search and filtering.
- Stable component rendering.

Optimize only where actual bottlenecks are observed.

Do not introduce virtualization or other dependencies without a measurable need.

## 5. Network and browser resilience

Verify graceful behaviour when:

- The JSON request fails.
- The browser reloads.
- The user is on a slow connection.
- The user navigates away and returns.
- A chart or optional UI section cannot render.

Ensure critical company information remains accessible even if a non-essential component fails.

## 6. Accessibility

Follow WCAG 2.2 AA practices where applicable.

Implement:

- Semantic HTML.
- Proper heading hierarchy.
- Keyboard navigation.
- Visible focus states.
- Descriptive accessible labels.
- Adequate text contrast.
- Accessible chart alternatives.
- Non-colour-only status indicators.
- Reduced-motion support.

Do not make colour the only indicator for profit, loss or severity.

## 7. Final validation

Use browser testing and manual checks.

Fix verified issues without introducing unnecessary visual redesign or modifying correct financial logic.

Provide the tested viewport sizes, scenarios, identified issues and their resolutions.</WritingBlock>

---

## Phase 5 — Testing, performance and reliability

<WritingBlock id="62848" variant="standard"># PROMPT 7 — COMPREHENSIVE TESTING, BUG DETECTION AND PERFORMANCE OPTIMIZATION

Act as a Senior QA Automation and Performance Engineer.

Your task is to verify the correctness and reliability of the complete FileSure application.

Do not simply add tests that confirm the current implementation. Tests must verify expected business behaviour independently.

## 1. Unit testing

Create or improve automated tests for:

- Date parsing.
- Financial-year parsing.
- Currency normalization.
- Data validation.
- Duplicate detection.
- Revision resolution.
- Financial-year grouping.
- Financial growth.
- Profit margins.
- Missing-value handling.
- Timeline generation.
- Anomaly detection.
- Narrative generation.

Test valid, invalid, boundary and unusual inputs.

## 2. Integration testing

Run the original supplied JSON through the complete data engine.

Assert:

- 19 original records are preserved.
- The expected financial series is produced.
- S1081 is counted once analytically.
- S1171 is selected for FY 2021–22.
- S1166 remains available as superseded evidence.
- FY 2020–21 remains missing.
- Financial unit conversions are correct.
- Anomaly findings reference the correct filing IDs.
- Loan chronology handling uses cautious wording.
- Every relevant calculation contains source evidence.

## 3. Edge and stress testing

Create additional fixtures for:

- Empty inputs.
- Invalid JSON.
- Partially malformed records.
- Unknown filing types.
- Null financial values.
- Negative revenue.
- Negative profit.
- Zero revenue.
- Very large monetary amounts.
- Unknown currency units.
- Duplicate records.
- Same-ID conflicting records.
- Multiple unrevised accounts for the same year.
- Invalid chronological data.
- Large datasets.

Ensure graceful degradation.

## 4. End-to-end testing

Use Playwright if already installed or introduce it only when appropriate.

Verify:

- The company overview loads.
- Financial KPIs render correctly.
- Charts display the correct figures.
- Missing years are visible.
- Timeline events are ordered correctly.
- Findings show their evidence.
- Filing details can be expanded.
- Search and filtering work.
- Mobile navigation works.
- The application has no uncaught runtime errors.

## 5. Performance review

Inspect:

- Repeated data processing.
- Unnecessary React renders.
- Expensive component operations.
- Excessive dependencies.
- Unnecessary external network requests.
- Large asset sizes.
- Chart rendering.
- Memory-heavy operations.

Use efficient data structures.

Avoid premature optimization and do not add unnecessary libraries.

## 6. Build and code quality

Run the available:

- TypeScript checks.
- ESLint.
- Unit tests.
- Integration tests.
- Browser tests.
- Production build.

Fix genuine failures.

Do not suppress warnings or weaken tests simply to make the project pass.

## 7. Required report

Provide:

1. Tests executed.
2. Results of each test group.
3. Bugs discovered.
4. Fixes implemented.
5. Performance issues identified.
6. Remaining known limitations.
7. Overall production-readiness assessment.

Never report a test as passed if it was not executed.</WritingBlock>

<WritingBlock id="62849" variant="standard"># PROMPT 8 — FINAL END-TO-END ENGINEERING REVIEW AND GAP CLOSURE

Perform a final independent technical review of the complete FileSure application.

Act as an experienced engineering reviewer evaluating a product before public release.

Do not assume that previous implementation tasks were completed correctly. Verify the actual code and running application.

## 1. Revisit the original assignment

Confirm that the application:

- Explains the company's story year by year.
- Shows revenue and profit trends accurately.
- Identifies problems hidden in the source data.
- Explains how the data problems were handled.
- Works on both desktop and mobile.
- Handles empty, invalid and very long inputs.

## 2. Recheck data correctness

Re-run all golden financial assertions.

Inspect:

- Raw data preservation.
- Duplicate detection.
- Revised account selection.
- Financial units.
- Missing periods.
- Profit/loss calculations.
- Revenue movements.
- Timeline chronology.
- Data-quality findings.
- Source traceability.

Check for incorrect labels, rounding problems and unsupported narrative statements.

## 3. Architecture and maintainability

Review:

- Separation of concerns.
- Type safety.
- Duplicate business logic.
- Component responsibilities.
- Dependency necessity.
- Error handling.
- Data-flow consistency.
- Unused files and code.
- Configuration quality.

Identify unnecessary complexity.

## 4. User experience review

Open the application as a first-time visitor.

Determine whether a business owner can understand it without instructions.

Check:

- First viewport.
- Information hierarchy.
- Readability.
- Chart clarity.
- Timeline comprehension.
- Finding explanations.
- Filing traceability.
- Mobile experience.
- Empty and error states.

Identify any situation where the UI could mislead a business owner.

## 5. Fix verified problems

For every discovered issue:

1. Explain the issue.
2. Identify the affected file or component.
3. Determine the root cause.
4. Implement the smallest reliable fix.
5. Add a regression test where appropriate.
6. Re-run the relevant verification.

Do not perform speculative refactoring.

Do not change correctly working functionality merely because you prefer another implementation.

## 6. Final quality gate

Run all relevant validation commands, tests and the production build.

Verify that:

- There are no critical data correctness bugs.
- Required functionality is complete.
- There are no major responsive layout defects.
- The browser console has no uncaught errors.
- All important findings contain supporting evidence.
- The repository is ready for public deployment.

## 7. Final engineering report

Provide a clear report containing:

| Category | Result | Remaining issues |
|---|---|---|
| Data processing | | |
| Financial correctness | | |
| Architecture | | |
| Functionality | | |
| UI/UX | | |
| Responsive behaviour | | |
| Accessibility | | |
| Performance | | |
| Testing | | |
| Deployment readiness | | |

Give an honest final assessment.

Do not claim the application is production-ready if critical issues remain.</WritingBlock>

---

## Phase 6 — Deployment and submission

<WritingBlock id="62850" variant="standard"># PROMPT 9 — PRODUCTION DEPLOYMENT, REPOSITORY AND SUBMISSION READINESS

Prepare the completed FileSure application for the actual internship submission.

The assignment requires a public live link, public GitHub repository, complete unedited AI chat exports and a demonstration video.

## 1. Production readiness

Verify:

- Production build succeeds.
- Static JSON is served correctly.
- All required assets load.
- No development-only configuration is required.
- No private API keys or secrets are exposed.
- The application works without authentication.
- Direct page refresh works.
- No unexpected console errors occur.

## 2. GitHub repository

Inspect and prepare:

- Source code.
- Original synthetic dataset.
- Automated tests.
- Configuration.
- README.
- Required AI-chat export directory.

Make sure `.gitignore` excludes:

- node_modules.
- Local build output where appropriate.
- Environment secrets.
- Local caches.
- Unnecessary temporary files.

Keep the original source JSON unchanged.

Do not commit private company data.

## 3. README

Create a professional README containing:

1. Project name and purpose.
2. Live deployment URL.
3. Feature overview.
4. Technology stack.
5. Architecture and data pipeline.
6. Data normalization rules.
7. Duplicate and revision handling.
8. Anomaly detection explanation.
9. Testing strategy.
10. Local setup instructions.
11. Production build instructions.
12. Known limitations.
13. Synthetic-data disclaimer.

Ensure every technical statement reflects the actual implementation.

## 4. AI chat exports

The assignment requires actual, complete, unedited AI conversations in Markdown under `ai-chats/`.

Do not create fictional conversations or reconstruct previous messages.

Do not summarize actual conversations in place of original transcripts.

The user will export the real conversations using the AI platform's export functionality.

Check that the final repository has a clearly named ai-chats directory and provide a checklist for verifying the exported files.

## 5. Vercel deployment

Prepare the application for Vercel static deployment.

Verify:

- Framework preset.
- Build command.
- Output directory.
- Dependency installation.
- Public JSON asset path.
- Production routing.

Use the existing GitHub repository.

Do not claim deployment succeeded unless the public URL has actually been created and tested.

## 6. Live application verification

After deployment, verify the public application in a fresh browser session.

Check:

- Public accessibility without login.
- Company data loading.
- Charts and financial figures.
- Timeline.
- Data-quality section.
- Filing register.
- Mobile responsiveness.
- Direct page refresh.
- No missing production assets.

## 7. Demonstration video preparation

Create a practical 5–10 minute demonstration outline covering:

- Project objective.
- Company overview.
- Financial performance.
- Timeline.
- Duplicate and revised record handling.
- Missing financial year.
- Financial anomalies.
- Filing source traceability.
- Responsive mobile experience.
- Data-processing architecture.
- Tests.
- Public deployment.

Keep the demonstration focused on real functionality and genuine engineering decisions.

## Final deliverable report

Provide:

- Repository readiness.
- Deployment configuration.
- Live URL, only when verified.
- README status.
- AI-chat directory readiness.
- Demo video checklist.
- Remaining submission requirements.

Do not invent GitHub links, deployment URLs or AI conversation exports.</WritingBlock>

---

# How to use these prompts effectively

My recommendation is to follow this workflow:

<box border radius="lg" padding={3} gap={3}>
  **Claude Code execution workflow**

  <row align=center gap={2}>
    <badge color="success">01</badge>
    **Paste Prompt 0 once**
  </row>
  Establish the project-wide engineering instructions.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <badge color="success">02</badge>
    **Run Prompt 1**
  </row>
  Let Claude inspect the existing code and produce the gap report. Review it before implementation.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <badge color="success">03</badge>
    **Run Prompts 2–4**
  </row>
  Fix data processing, financial calculations and company intelligence first.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <badge color="success">04</badge>
    **Run Prompts 5–6**
  </row>
  Improve the interface and make it reliable on all screen sizes.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <badge color="success">05</badge>
    **Run Prompts 7–8**
  </row>
  Test everything and fix verified defects.

  <divider color="subtle"/>
  <row align=center gap={2}>
    <badge color="success">06</badge>
    **Run Prompt 9**
  </row>
  Prepare deployment and final submission.
</box>

## Three important rules when using Claude Code

**1. Never allow it to rewrite everything blindly.**

Your existing implementation may already contain working features. Ask Claude to identify gaps and make targeted changes rather than replacing entire modules.

**2. Make it prove correctness.**

For example, don't accept "currency conversion implemented successfully." Ask it to demonstrate that 6.38 crore becomes ₹638 lakh and that the corresponding test passes.

**3. Maintain the genuine AI conversation history.**

The assignment explicitly requires complete, unedited AI transcripts. Export the actual chats independently as you work. Do not ask Claude to generate reconstructed transcripts.

---

## My recommendation for your assignment

The three phases that deserve the most engineering attention are:

1. **Data engineering:** Correct normalization, duplicate detection and revision handling.
2. **Financial intelligence:** Accurate calculations, anomaly detection and evidence-backed explanations.
3. **User experience:** A professional company story that business owners can understand within one minute.

These directly address the assignment's requirements and its architecture, functionality and presentation assessment criteria. <FileCite ref_id="turn0file0" line_range_start={133} line_range_end={181}/> <FileCite ref_id="turn0file0" line_range_start={294} line_range_end={429}/> <FileCite ref_id="turn0file0" line_range_start={433} line_range_end={517}/>

**One final piece of advice:** Do not optimize for the amount of code Claude writes. Optimize for how much verified engineering improvement each change delivers. That is particularly important because AI steering carries 35 of the 100 assessment points.
