/*
QUESTION:-
Given an array arr[] of n elements, write a function to search a given element x in arr[].
If the element is present, return its index; otherwise return -1.

APPROACH:-
Traverse the array using a loop and when the element is equal to x return the index.
If the loop ends without a match, return -1.
*/

int linearSearch(int arr[], int n, int x)
{
    for (int i = 0; i < n; i++)
    {
        if (arr[i] == x)
            return i;
    }
    return -1;
}

// TIME COMPLEXITY = O(N)
// SPACE COMPLEXITY = O(1)
