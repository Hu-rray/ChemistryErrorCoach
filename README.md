# Chemistry Error Coach

Chemistry Error Coach helps students work through introductory stoichiometry problems. Upload a photo of your handwritten work or type your solution, check what the coach understood, and explain or correct your reasoning. Then solve a new problem independently.

## Quick start on Windows

1. Download and extract the repository, or clone it with Git.
2. Make sure Python and `curl.exe` are available. The app uses the Python standard library, so there are no packages to install with `pip`.
3. Double-click [Start-ChemistryCoach.cmd](Start-ChemistryCoach.cmd). If your browser does not open automatically, visit [http://127.0.0.1:8017/](http://127.0.0.1:8017/).
4. Select **Try an example** to explore the review and coaching steps without an API key. For your own problems, photo transcription, or **Practice**, [set up TAMU access](#set-up-tamu-access).
5. When you finish, double-click [Stop-ChemistryCoach.cmd](Stop-ChemistryCoach.cmd). Closing the browser tab leaves the server running.

**Can several people use the app?** Yes. Each person can download and run a separate copy on their own computer. The address `127.0.0.1` always refers to the device opening the page. Sharing that link with a classmate or opening it on your phone will not connect to the server on your PC. This version does not provide a shared website.

**Do I need Python 3.11?** Python 3.11 and 3.14 both passed the local tests. The launchers first look for `%LOCALAPPDATA%\Programs\Python\Python311\python.exe`. If that file is absent, they use the `python` command on your PATH. If you already have Python 3.14 on your PATH, you do not need to install 3.11.

## Set up TAMU access

Create a plain text file named `.env` next to `server.py`. Replace the placeholder with your authorized TAMU project key.

```dotenv
TAMU_OPENAI_API_KEY=your-tamu-billing-key
TAMU_OPENAI_BASE_URL=https://gateway.api.tamu.ai/v1
TAMU_MODEL=gpt-6-astra
```

- If the app has no local `.env`, it looks for `../TAMU-GPT-Student-Package/.env`. It reads one file and does not merge settings from both.
- Keep your key private. Git ignores `.env`. The Python server uses the key to contact the TAMU gateway and does not send it to the browser. The client only supports the gateway and model shown above.
- Select **TAMU access** in the footer to check model availability. If access is blocked, check your Cloudflare WARP connection and sign in to TAMU again.

## Try the built-in example

Select **Try an example** and then **Confirm & analyze**. The example asks how much water forms when 4.00 g of hydrogen reacts with excess oxygen.

**2H₂ + O₂ → 2H₂O**

Use 2.00 g/mol for H₂ and 18.0 g/mol for H₂O. The sample solution gives 72.0 g. Select **Grams of hydrogen** to identify what the starting quantity represents, then correct the calculation.

1. Convert hydrogen to moles. 4.00 g ÷ 2.00 g/mol = 2.00 mol H₂.
2. Apply the 2:2 mole ratio. 2.00 mol H₂ produces 2.00 mol H₂O.
3. Convert water to grams. 2.00 mol × 18.0 g/mol = 36.0 g H₂O.

Enter `36.0` as the final answer. To see the correct-answer path, restart the example and enter the corrected solution in **Review** before selecting **Confirm & analyze**.

The local example checks explanations with simple keyword rules. Select **Analyze with TAMU** for a more flexible review. Generating and grading a practice problem always uses TAMU, even after the built-in example.

## Work through your own problem

1. **Submit.** Select **Start a new problem**, then **Upload photos** or **Enter text**. You can use one photo for both the problem and your solution, or upload them separately. Use clear JPEG or PNG images and cover names and student IDs before uploading.
2. **Review.** Select **Review my work**. For photo submissions, this sends the images to TAMU for transcription. No separate OCR software is required. Check the equation, numbers, units, molar masses, and solution. Correct any uncertain text marked `[?]`, then select **Confirm & analyze**.
3. **Learn.** If your answer is correct, explain why your method works. Otherwise, answer the coach's question and revise your calculation. Use **Hint** or **Explain this step** when available.
4. **Practice.** Solve a new problem without hints. Type your reasoning or [upload your handwritten work](#submit-handwritten-practice-work). Enter the numerical answer in the unit shown beside the field.
5. **Summary.** Review your initial answer, corrections, and practice result. Select **Practice again** for another problem of the same type.

Going **Home** or refreshing the page clears work in progress.

### Submit handwritten practice work

1. On **Try it on your own**, select **Upload handwritten work** and choose one photo. Select the preview to enlarge it, or use **Replace photo** or **Remove photo**.
2. Select **Read photo** to send the image to TAMU. This step transcribes the work without giving hints or grading it.
3. If you already typed a solution, choose **Use transcription** to replace it or **Close** to keep your text. Check **Show your reasoning** and **Final answer**. Correct any `[?]` markers and enter the final number yourself if it is missing or uses a different unit.
4. Select **Submit my work** to grade the contents of the two fields. You can also type directly into both fields and skip the photo.

### How practice problems are generated

The app asks TAMU to generate two candidates for each new exercise. The request includes the original problem, your written solution and explanation, the concept being practiced, feedback, and recent exercise details. It excludes the original photos.

Python checks the atom balance, coefficients, and units, then calculates molar masses from a built-in table of classroom atomic weights. The app shows the first candidate that passes validation. It preserves the original unit conversion and avoids the original equation and the ten most recent equations. Use the equation and molar masses displayed for each new problem.

- **Different problem** requests a new exercise. The app asks before replacing work you have typed or uploaded.
- An incorrect answer or a trip back to the previous step keeps the current exercise.
- If TAMU is unavailable or neither candidate passes validation, the app shows an error and keeps your work so you can retry.
- Grading uses the displayed exercise and sends your reasoning and final answer to TAMU. If you still have a fixed exercise open from an older release, start a new session to generate a compatible exercise.

## Supported chemistry

The coach handles single-step problems that ask for the mass or amount in moles of a product, given the amount of one reactant. All other reactants must be in excess. Include the molar masses given in the problem. For student-submitted problems, Python uses the coefficients and molar masses extracted by TAMU.

Limiting-reactant and percent-yield problems are outside the current scope. Validation cannot guarantee that every generated reaction is chemically feasible or that every question is worded correctly. Significant-figure formatting alone does not count as an error.

## Token usage and learning history

Select **TAMU** in the header to see input, output, and total tokens.

| View | What it measures |
| --- | --- |
| **This problem** | Usage for the current session, also shown in the footer. Starting a new problem, going home, or refreshing resets the counter. |
| **This app** | Usage recorded by this installation since tracking began. The local `coach-usage.sqlite3` file stores aggregate call counts, token totals, and the number of responses missing usage data. |
| **Shared TAMU project** | Project data reported by TAMU, which may include other apps and users. **Monthly** shows monthly tokens. **Project** shows project totals. **Budget**, **Used**, and **Remaining** use TAMU's budget units, not token counts. |

Photo transcription, AI analysis, explanation checks, practice generation, grading, and retries can consume tokens. A `+` indicates an incomplete total. Requests that receive no response may be missing from the count. Opening the usage panel or selecting **Refresh** retrieves project data without calling the model.

Open **How it works → Learning history** to view the ten most recent completed sessions or clear the history. The browser retains up to 100 session summaries, including completion time, duration, initial correctness, hints, attempts, practice submissions, mode, and token usage. It also keeps up to 64 recent exercise identifiers to help avoid repeats. Clearing history removes those identifiers and session summaries but leaves the app-wide usage totals intact.

The app has no photo archive. The TAMU client deletes temporary JSON request files after each request. TAMU's own data handling policies apply to content sent to its service.

## Run the local tests

From the project folder, run the following command.

```powershell
python -B -m unittest test_coach test_practice test_usage
```

All 14 tests passed on Python 3.11.9, 3.14.6 (Anaconda), and 3.14.7. The home page, health endpoint, and local example analysis also worked on all three versions. These checks did not call the live TAMU model.
